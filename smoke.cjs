const { spawn, execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
const origin = 'http://127.0.0.1:8080';
const base = origin + '/DependencyManager';
const child = spawn('cmd.exe', ['/d', '/c', 'Start.cmd'], {stdio: 'inherit', cwd: __dirname});
async function test() {
  for (let i = 0; i < 35; i++) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    assert.equal(child.exitCode, null);
    const response = await fetch(base + '/', {signal: AbortSignal.timeout(3000)}).catch(() => null);
    if (!response) continue;
    assert.equal(response.status, 200);
    const html = await response.text();
    const script = html.match(/src="(\/DependencyManager\/static\/js\/main\.[^"]+)"/);
    assert.ok(script);
    assert.equal((await fetch(origin + script[1])).status, 200);
    for (const route of ['/Dependency-manager','/hierarchy','/view-report']) {
      assert.equal(await (await fetch(base + route)).text(), html);
    }
    console.log('React routes and script OK');
    const compare = from => fetch(base + '/api/uploadPathForCompare', {
      method:'POST', headers:{'Content-Type':'application/json', Origin:from},
      body:JSON.stringify([path.join(__dirname,'pom.xml'), ...process.argv.slice(2).map(file=>path.resolve(file))])
    });
    assert.equal((await compare('https://example.org')).status,403);
    const result = await compare(origin);
    assert.equal(result.status,200);
    const rows = await result.json();
    assert.ok(rows.some(row=>row.artifactId==='poi-ooxml'));
    console.log('Cross-origin block and POM comparison OK:',rows.map(row=>row.artifactId));
    return;
  }
  throw Error('App did not start');
}
test().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>{
  if(child.exitCode===null) execFileSync('taskkill.exe',['/PID',String(child.pid),'/T','/F']);
});
