import fs from 'node:fs';
const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const sections = JSON.parse(read('src/order.json'));
const script = sections.map(name => read('src/'+name+'.js').trimEnd()).join('\n\n');
const output = read('src/shell.html').replace('<!-- RIPPLE_SCRIPT -->', () => '<script>\n'+script+'\n</script>');
fs.writeFileSync(new URL('index.html', import.meta.url),output);
