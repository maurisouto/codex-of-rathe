// Uses the axe-core copy installed by the repository toolchain. Gradient contrast is measured
// from a screenshot with text hidden, following the existing Three of a Kind audit method.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

module.exports = async function checkAccessibility(page, label, selector = "main") {
  await page.evaluate(axe);
  const audit = await page.evaluate(`axe.run(document.querySelector(${JSON.stringify(selector)}), {
    runOnly: {type:'tag',values:['wcag2a','wcag2aa']}
  }).then(r=>({violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),
    incomplete:r.incomplete.filter(v=>v.id==='color-contrast').flatMap(v=>v.nodes.map(n=>n.target.join(' ')))}))`);
  assert.deepEqual(audit.violations, [], `${label}: accessibility violations ${JSON.stringify(audit.violations)}`);
  const contrast = [];
  for (const target of audit.incomplete) {
    const info = await page.evaluate(`(()=>{
      const el=document.querySelector(${JSON.stringify(target)}); if(!el) return null;
      // Non-informative, accessibility-hidden ornaments have no WCAG text-contrast requirement.
      if(el.closest('[aria-hidden=true]') && !/[\\p{L}\\p{N}]/u.test(el.textContent)) return {skipped:'decorative aria-hidden ornament'};
      const s=getComputedStyle(el), range=document.createRange();range.selectNodeContents(el);
      const r=range.getBoundingClientRect();if(r.width<1||r.height<1)return null;
      const nodes=[el,...el.querySelectorAll('*')];
      window.fsContrastNodes=nodes.map(n=>[n,n.getAttribute('style')]);
      const result={color:s.color,size:parseFloat(s.fontSize),weight:Number(s.fontWeight)||400,
        text:el.textContent.trim().slice(0,80),clip:{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}};
      nodes.forEach(n=>{n.style.setProperty('color','transparent','important');n.style.setProperty('-webkit-text-fill-color','transparent','important');n.style.setProperty('text-shadow','none','important')});
      return result;
    })()`);
    if (!info) continue;
    if (info.skipped) { contrast.push({ target, skipped: info.skipped }); continue; }
    let data;
    try { ({ data } = await page.capture(info.clip)); }
    finally { await page.evaluate("window.fsContrastNodes.forEach(([n,s])=>s===null?n.removeAttribute('style'):n.setAttribute('style',s)); delete window.fsContrastNodes"); }
    const ratio = await page.evaluate(`(async()=>{
      const img=new Image();img.src=${JSON.stringify(`data:image/png;base64,${data}`)};await img.decode();
      const canvas=new OffscreenCanvas(img.width,img.height),ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
      const px=ctx.getImageData(0,0,img.width,img.height).data,probe=new OffscreenCanvas(1,1).getContext('2d');
      probe.fillStyle=${JSON.stringify(info.color)};probe.fillRect(0,0,1,1);const [r,g,b,a0]=probe.getImageData(0,0,1,1).data,a=a0/255;
      const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
      const lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b),ratios=[];
      for(let i=0;i<px.length;i+=4){const bg=lum(px[i],px[i+1],px[i+2]),fg=lum(a*r+(1-a)*px[i],a*g+(1-a)*px[i+1],a*b+(1-a)*px[i+2]);ratios.push((Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05))}
      ratios.sort((a,b)=>a-b);return ratios[Math.floor(ratios.length*.05)];
    })()`);
    const required = info.size >= 24 || (info.size >= 18.66 && info.weight >= 700) ? 3 : 4.5;
    contrast.push({ target, text: info.text, required, worst5Percent: Number(ratio.toFixed(2)) });
    assert.ok(ratio >= required, `${label}: contrast ${ratio.toFixed(2)} < ${required}: ${info.text}`);
  }
  return { label, violations: audit.violations, gradientContrast: contrast };
};
