import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const origin=process.env.PORTFOLIO_URL || 'https://aagamportfolio.vercel.app';
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const response=await page.goto(origin,{waitUntil:'domcontentloaded'});
  assert.equal(response?.status(),200,'Public homepage must return 200');
  await page.getByRole('button',{name:'Data City'}).click({timeout:15000});
  await page.getByRole('link',{name:'Open RecallGraph case study'}).click();
  await page.locator('#case-recall').getByText('Engineering approach').waitFor();
  await page.getByRole('link',{name:'Aagam Jain home'}).click();
  await page.getByRole('button',{name:'Portrait',exact:true}).click();
  const contract=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Contract Lifecycle',exact:true})});
  await contract.getByRole('button',{name:'Explore case study'}).click();
  for(const [step,title] of [['Submit','Capture the contract'],['Approve','Route the review'],['Report','Show the outcome']]) {
    await page.getByRole('button',{name:step,exact:true}).click();
    await page.getByRole('heading',{name:title}).waitFor();
  }
  await page.getByRole('button',{name:'Open navigation'}).click();
  await page.getByRole('link',{name:'About',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#about');
  await page.locator('#about img').evaluate(img=>img.decode());
  const downloading=page.waitForEvent('download');
  await page.getByRole('link',{name:'Résumé',exact:true}).first().click();
  const file=await downloading;
  assert.equal(file.suggestedFilename(),'Aagam-Jain-Resume.pdf');
  const downloaded=await readFile(await file.path());
  const original=await readFile(new URL('../../public/Aagam-Jain-Resume.pdf',import.meta.url));
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest(downloaded),digest(original),'Downloaded resume differs from the repository PDF');
  assert.deepEqual(errors,[],'Browser runtime errors');
  console.log('Passed: public homepage, Data City, three workflow stages, mobile menu, portrait and resume download.');
} finally {
  await browser.close();
}

