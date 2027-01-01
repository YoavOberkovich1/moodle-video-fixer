// Usage: node training/import-quality.js /path/to/quality.json
const fs=require('node:fs');
const q=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const layers=q.layers.slice(0,7).map((l,i)=>{
  const input=i?32:1,out=i===6?4:32;
  if(l.type!=='conv3x3'||l.in!==input||l.out!==out||l.weights.length!==9*input*out||
      l.bias.length!==out||![...l.weights,...l.bias].every(Number.isFinite))throw Error('Invalid layer '+i);
  return [l.weights,l.bias];
});
if(layers.length!==7||q.residual!=='bilinear'||q.scale!==2||q.layers[7].type!=='depth_to_space')throw Error('Unexpected graph');
fs.writeFileSync('extension/quality-weights.js','// PianoNic/LiveActionSR-2x Quality, MIT. See THIRD_PARTY.md\nconst QualityWeights='+JSON.stringify(layers)+';\n');
