import healthDemo from './health-demo.json';

export const contact = {
  email: 'aagam8216@gmail.com',
  linkedin: 'https://linkedin.com/in/aagamjain18',
  github: 'https://github.com/Aagam30',
  resume: '/Aagam-Jain-Resume.pdf'
};

export const projects = [
  {name:'RecallGraph',type:'DATA ENGINEERING',subtitle:'Food recall traceability',status:'End-to-end Fabric run verified',art:'recall',summary:'Traced 10,008 synthetic order records and 2,010 shipment legs across eight warehouses against a real FDA recall.',
    problem:'When a recall arrives, a retailer needs to know which units are affected and which orders need a human to verify the evidence.',
    approach:'A Microsoft Fabric pipeline invokes Azure Data Factory to land openFDA JSON in OneLake, then runs a PySpark notebook. The Batch Passport connects each decision to shipment evidence, and a Delta event ledger applies late corrections.',
    built:'The Azure Data Factory run landed 50 historical notices. For recall F-0979-2018, the dashboard showed 5,727 affected warehouse units, 3,905 affected customer units across 1,954 orders, and 402 Batch Passports flagged for manual review. Replaying the correction batch produced zero extra updates.',
    planned:'',stack:['Azure Data Factory','Microsoft Fabric','PySpark','Delta Lake','SQL','REST APIs'],repo:'https://github.com/Aagam30/RecallGraph',demo:'',dashboard:'/recallgraph-dashboard.png'},
  {name:'Intelligent DataOps',type:'DATA ENGINEERING',subtitle:'Self-healing data pipeline',status:'In development',art:'lake',summary:'An experiment in making data pipelines observable, from source ingestion to incident response.',
    problem:'A failed transformation can leave downstream reports looking complete even when their data is stale. How can an operator see where a pipeline broke?',
    approach:'FabricOps Sentinel maps a route from source CSVs through Fabric Data Factory and a OneLake lakehouse to quality checks and incident handling.',
    built:'The repository contains synthetic sales, inventory and customer data, a pipeline registry and a setup checklist.',
    planned:'Ingestion, PySpark transformations, monitoring tables and Dataverse incident routing are planned. AI-assisted diagnosis and self-healing are experimental directions.',
    stack:['Microsoft Fabric','PySpark','SQL','Power Automate'],repo:'https://github.com/Aagam30/FabricOpsSentinel',demo:''},
  {name:'ContractHub',type:'WORKFLOW AUTOMATION',subtitle:'Contract lifecycle management portal',status:'Internship project',art:'contract',summary:'A Power Platform portal for contract intake, document review, and e-signature tracking.',
    problem:'Contract documents, approval decisions and metadata need to stay connected as a contract changes hands.',
    approach:'The portal brings Power Pages and Power Apps together with Dataverse, SharePoint and Azure SQL. Power Automate handles routing across systems.',
    built:'At IFI Tech Solutions, I worked on contract data integration, document synchronization, approval workflows and Power BI dashboards. The public repository shows three portal pages and seven flow definitions, including DocuSign event handling and signed-document archiving.',
    planned:'',stack:['Power Pages','Power Apps','Power Automate','SharePoint','Dataverse','Power BI','Copilot Studio','Azure SQL'],repo:'https://github.com/Aagam30/contracthub-clm',demo:'',video:'https://1drv.ms/v/c/ec7e5099c7a43126/IQAJDYY-L7UlTZFojIjMNJPcAdD4gw6hPCyLthjKLSxHo4E?e=DrX1Rs'},
  {name:'Health AI',type:'MACHINE LEARNING',subtitle:'Symptom-based prediction',status:'Implemented',art:'health',summary:'A machine learning application that translates a set of symptoms into five ranked predictions across 41 disease classes.',
    problem:'A single classification hides other possible matches. How can an educational model show several plausible results?',
    approach:'A Flask application passes symptom inputs into a Random Forest classifier. SQLite stores assessment history for the application.',
    built:'The model ranks its top five predictions across 41 classes. Visitors can review the results and previous assessments in a dashboard.',
    planned:'',stack:['Python','Random Forest','Flask','SQLite'],repo:'https://github.com/Aagam30/Health_AI',demo:healthDemo.url}
] as const;

export const systems = [
  {name:'Data engineering',items:['Microsoft Fabric','PySpark','Azure Data Factory','Azure Data Lake','ETL pipelines','Apache Spark','Delta Lake','Data warehousing']},
  {name:'Programming',items:['Python','Java','SQL']},
  {name:'Data & analytics',items:['Power BI','Pandas','NumPy','Data modeling']},
  {name:'Microsoft ecosystem',items:['Power Apps','Power Automate','Power Pages','Dataverse','SharePoint','Copilot Studio']},
  {name:'Developer tools',items:['Git','GitHub','VS Code','REST APIs']}
];
export const credentials = [
  ['Microsoft','Fabric Data Engineer Associate','DP-700','Microsoft Certified · Exam score 762 / 1000'],
  ['Microsoft','SQL AI Developer Associate','DP-800','Microsoft Certified · Exam score 875 / 1000'],
  ['Microsoft','Azure Data Fundamentals','DP-900','Microsoft Certified · Exam score 852 / 1000'],
  ['NPTEL','Programming in Java','Gold + Elite','97% · Top 2% of 26,183 learners'],
  ['Databricks','Databricks Fundamentals','Accreditation','Apache Spark, Lakehouse and Delta Lake fundamentals'],
  ['NPTEL','C Programming','Elite','NPTEL · Elite certification']
];
