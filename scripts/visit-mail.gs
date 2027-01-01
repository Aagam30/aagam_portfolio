// Deploy as a web app and keep its URL in the server-only VISIT_MAIL_WEBHOOK variable.
function doPost(e) {
  const reply = value => ContentService.createTextOutput(value);
  if (!e.postData || e.postData.length > 160) return reply('invalid');
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (error) {
    return reply('invalid');
  }
  if (!data || !['visit', 'resume'].includes(data.event) ||
      typeof data.source !== 'string' || !/^[A-Za-z0-9 -]{1,48}$/.test(data.source)) {
    return reply('invalid');
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return reply('limited');
  try {
    const cache = CacheService.getScriptCache();
    const key = data.event + ':' + data.source;
    if (cache.get(key) || MailApp.getRemainingDailyQuota() < 1) return reply('limited');
    const action = data.event === 'visit' ? 'Portfolio visit' : 'Résumé click';
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, HH:mm:ss');
    MailApp.sendEmail({
      to: 'aagam8216@gmail.com',
      name: 'Portfolio alerts',
      subject: action + ' · ' + data.source,
      body: action + '\nLink source: ' + data.source + '\nTime: ' + timestamp + ' IST\n\nThe source identifies the shared link, not the visitor.'
    });
    cache.put(key, 'sent', 60);
    return reply('sent');
  } finally {
    lock.releaseLock();
  }
}
