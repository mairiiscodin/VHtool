
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const browser=process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const temp=mkdtempSync(resolve('tests','chrome-'));
try {
  const source=readFileSync('index.html','utf8');
  const code=readFileSync('tests/browser-suite.js','utf8');
  const oldSource=readFileSync('tests/fixtures/VHtool-original.txt','utf8');
  const oldDemo=oldSource.slice(oldSource.indexOf('function demo(){'),oldSource.indexOf('function blank(){'));
  const path=join(temp,'suite.html');
  writeFileSync(path,source.replace('</body>',()=>'<pre id="qaResults"></pre><pre id="benchmarkMetrics"></pre><script>\n'+oldDemo.replace('function demo','function originalDemo')+'\n'+code+'\n</script></body>'));
  const result=spawnSync(browser,['--headless=new','--disable-gpu','--no-first-run',
    '--window-size=1500,1000','--user-data-dir='+join(temp,'profile'),'--virtual-time-budget=500','--dump-dom',pathToFileURL(path).href],
    {encoding:'utf8',maxBuffer:32*1024*1024,timeout:90000});
  const contents=id=>result.stdout?.match(new RegExp('<pre id="'+id+'">([^<]+)</pre>'))?.[1];
  function readResult(id){
    const value=contents(id);
    return value?JSON.parse(value.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')):null;
  }
  const results=readResult('qaResults');
  if(!results)throw Error((result.error?.message||'Chrome did not report results')+'\n'+result.stderr);
  for(const test of results)console.log((test.passed?'PASS ':'FAIL ')+test.name+(test.error?' — '+test.error:''));
  console.log('Benchmark',readResult('benchmarkMetrics'));
  process.exitCode=results.some(test=>!test.passed)?1:0;
}finally {
  rmSync(temp,{recursive:true,force:true,maxRetries:4,retryDelay:150});
}

