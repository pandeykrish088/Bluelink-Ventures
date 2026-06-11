#!/usr/bin/env node
/** Generate subsite HTML from BL_SUBSITES config */
const fs = require('fs');
const path = require('path');

const DATA = {
  interior: { num:5, file:'interior-subsite.html', title:'Interior Design', eyebrow:'Interior Design · Bluelink Ventures Ltd', h1:['Interior','Design','&','Styling'], h1sub:'Spaces That Reflect Nigerian Excellence', tagline:'Residential and commercial interiors — from concept boards to finished rooms across Nigeria since 1990.', servicesTitle:'Eight Interior Disciplines', services:[['Residential Interior Design','Bespoke living, dining, bedroom, and kitchen schemes tailored to Nigerian lifestyles.'],['Commercial Interior Fit-Out','Office, retail, hospitality, and institutional interiors for brand and flow.'],['Space Planning & Layout','Optimised floor plans, circulation routes, and furniture layouts.'],['Material & Finish Selection','Curated palettes of stone, timber, fabrics, and coatings.'],['Custom Furniture Design','Built-in joinery and bespoke pieces to specification.'],['Lighting Design','Layered ambient, task, and accent lighting integrated with architecture.'],['Colour & Mood Consultation','Psychology-led colour schemes for Nigerian light conditions.'],['FF&E Procurement','Furniture, fixtures, and equipment sourcing and installation.']], cta:'Transform Your Interior with Bluelink', ctaBody:'Speak with our interior design team for residential and commercial projects across Nigeria.', wa:'Interior%20Design', images:['https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&q=80','https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920&q=80','https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1920&q=80'] },
  'digital-fabricating': { num:6, file:'digital-fabricating-subsite.html', title:'Digital Fabricating & Specification', eyebrow:'Digital Fabricating · Bluelink Ventures Ltd', h1:['Digital','Fabricating','&','Specification'], h1sub:'Precision from Model to Manufacture', tagline:'CNC fabrication, BIM specifications, and digital twins — bridging design intent and site delivery.', servicesTitle:'Six Digital Disciplines', services:[['Building Information Modeling','LOD 100–400 BIM models for coordination and clash detection.'],['CNC & Digital Fabrication','Computer-controlled cutting of panels and bespoke components.'],['Technical Specification Writing','Detailed specs aligned to Nigerian standards.'],['Digital Twin Development','Live digital replicas for operations and lifecycle management.'],['3D Scanning & As-Built Surveys','Laser scanning for renovation and heritage projects.'],['Parametric Design Services','Algorithm-driven form finding for complex geometries.']], cta:'Digitise Your Next Project', ctaBody:'From BIM coordination to CNC output — Bluelink connects design data to fabrication.', wa:'Digital%20Fabricating', images:['https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1920&q=80','https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80'] },
  'building-materials': { num:7, file:'building-materials-subsite.html', title:'Building Materials', eyebrow:'Building Materials · Bluelink Ventures Ltd', h1:['Quality','Building','Materials','Supply'], h1sub:'Trusted Procurement Across Nigeria', tagline:'Aggregates, cement, steel, finishes, and specialist materials — sourced and delivered to your site.', servicesTitle:'Material Supply Categories', services:[['Structural Materials','Cement, steel, blocks, and precast elements.'],['Aggregates & Sand','Washed sand and granite chippings for concrete.'],['Roofing & Cladding','Aluminium sheets, tiles, and facade systems.'],['Plumbing & Drainage','Pipes, fittings, and drainage components.'],['Electrical & Lighting','Cable, switchgear, and luminaires.'],['Finishes & Tiling','Ceramic, porcelain, and natural stone.'],['Waterproofing Systems','Membranes and coatings for roofs and wet areas.'],['Quality Testing','Material testing and compliance documentation.']], cta:'Source Materials with Confidence', ctaBody:'Bluelink procures and delivers building materials to projects across all 36 states.', wa:'Building%20Materials', images:['https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80','https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&q=80','https://images.unsplash.com/photo-1460317442991-0ec209397118?w=1920&q=80'] },
  logistics: { num:8, file:'logistics-subsite.html', title:'Trucks & Logistics Services', eyebrow:'Logistics · Bluelink Ventures Ltd', h1:['Trucks','&','Logistics','Services'], h1sub:'Moving Projects Forward Across Nigeria', tagline:'Fleet operations, site deliveries, and project logistics — keeping programmes on schedule.', servicesTitle:'Logistics Capabilities', services:[['Construction Material Haulage','Tipper trucks and flatbeds for bulk site deliveries.'],['Equipment & Plant Transport','Low-loader transport for heavy plant.'],['Site Waste Removal','Debris collection and licensed disposal.'],['Inter-State Project Logistics','Long-haul routing between major Nigerian cities.'],['Just-in-Time Site Delivery','Scheduled deliveries aligned to site programme.'],['Fleet Management & Tracking','GPS-tracked fleet with dispatch coordination.']], cta:'Move Your Project Materials Reliably', ctaBody:'Bluelink logistics supports construction projects and accepts third-party haulage contracts.', wa:'Logistics%20Services', images:['https://images.unsplash.com/photo-1601584111747-47f7769d4094?w=1920&q=80','https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1920&q=80','https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80'] },
  cleaning: { num:9, file:'cleaning-subsite.html', title:'Cleaning Services', eyebrow:'Cleaning Services · Bluelink Ventures Ltd', h1:['Professional','Cleaning','Services'], h1sub:'Spotless Spaces for Work and Home', tagline:'Commercial, residential, and post-construction cleaning across Nigeria.', servicesTitle:'Five Cleaning Disciplines', services:[['Commercial Office Cleaning','Daily and periodic cleaning for corporate facilities.'],['Residential Deep Cleaning','Move-in, move-out, and scheduled home cleaning.'],['Post-Construction Cleanup','Handover-ready finishing after building completion.'],['Industrial & Warehouse Cleaning','Large-floor-area cleaning for factories and warehouses.'],['Specialist Surface Treatment','Marble polishing, carpet extraction, and glass cleaning.']], cta:'Book a Cleaning Consultation', ctaBody:'From one-off deep cleans to ongoing maintenance contracts across Nigeria.', wa:'Cleaning%20Services', images:['https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1920&q=80','https://images.unsplash.com/photo-1628177142898-93e547e4de29?w=1920&q=80','https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=1920&q=80'] },
  agritech: { num:10, file:'agritech-subsite.html', title:'Agritech', eyebrow:'Agritech · Bluelink Ventures Ltd', h1:['Agritech','&','Agribusiness'], h1sub:'Growing Nigeria\'s Agricultural Future', tagline:'Farm technology, agricultural trade, and resort development — extending Bluelink into agribusiness.', servicesTitle:'Six Agritech Disciplines', services:[['Farm Infrastructure Development','Irrigation, storage, and access roads for farm estates.'],['Greenhouse & Controlled Environment','Protected cultivation for year-round production.'],['Agricultural Trade & Supply','Bulk procurement of seeds, fertilisers, and inputs.'],['Agri-Resort & Eco-Tourism','Integrated farm resorts combining hospitality and agriculture.'],['Livestock Facility Design','Poultry and cattle housing for biosecurity and efficiency.'],['Precision Agriculture Technology','Soil sensors, drone mapping, and data-driven crop management.']], cta:'Invest in Nigeria\'s Agricultural Growth', ctaBody:'Bluelink Agritech combines land development with modern farm technology nationwide.', wa:'Agritech', images:['https://images.unsplash.com/photo-1500382017468-90403fed3c10?w=1920&q=80','https://images.unsplash.com/photo-1625246333195-78d9c038adbc?w=1920&q=80','https://images.unsplash.com/photo-1574943320210-4fd1b1d0e4c5?w=1920&q=80'] },
};

function build(cfg) {
  const h1html = cfg.h1.map(w => `<span class="word">${w}</span>`).join('&nbsp;');
  const slides = cfg.images.map((url, i) =>
    `<div class="kb-slide${i===0?' active':''}" style="background-image:url('${url}')"></div>`
  ).join('\n  ');
  const svcCards = cfg.services.map((s, i) => `
      <article class="svc-card reveal" style="transition-delay:${(i%4)*0.08}s">
        <span class="svc-num">${String(i+1).padStart(2,'0')}</span>
        <h3 class="svc-title">${s[0]}</h3>
        <p class="svc-desc">${s[1]}</p>
      </article>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Bluelink Ventures Ltd — ${cfg.title}. Nigeria since 1990.">
  <title>${cfg.title} | Bluelink Ventures Ltd</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/bluelink-shared.css">
  <style>
    :root { --navy:#0B2D6E; --black:#0A0A0F; --white:#FFF; --yellow:#F5C518; --grey-body:#C8CDD8; --grey-light:#8B95A8; --ease-out:cubic-bezier(0.22,1,0.36,1); }
    *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Inter',system-ui,sans-serif;background:var(--black);color:var(--grey-body);overflow-x:hidden}
    a{color:inherit;text-decoration:none}
    #hero{position:relative;width:100%;height:100svh;min-height:560px;overflow:hidden;background:var(--black);z-index:2}
    .kb-slide{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.6s ease}
    .kb-slide.active{opacity:1;animation:kb 8s ease-in-out infinite alternate}
    @keyframes kb{from{transform:scale(1)}to{transform:scale(1.07)}}
    .hero-overlay{position:absolute;inset:0;background:linear-gradient(135deg,rgba(7,20,40,.85),rgba(11,45,110,.45),rgba(10,10,15,.75));z-index:2}
    .hero-content{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;justify-content:flex-end;padding:0 clamp(24px,8vw,120px) clamp(64px,10vh,100px);max-width:1200px;margin:0 auto;left:0;right:0}
    .hero-eyebrow{font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:rgba(245,197,24,.75);margin-bottom:16px}
    .hero-h1{font-size:clamp(32px,5vw,72px);font-weight:800;line-height:1.08;color:var(--white);margin-bottom:18px}
    .hero-h1 .word{display:inline-block;opacity:0;transform:translateY(28px);animation:wordIn .7s var(--ease-out) forwards}
    .hero-h1 .word:nth-child(1){animation-delay:.2s}.hero-h1 .word:nth-child(2){animation-delay:.35s}
    .hero-h1 .word:nth-child(3){animation-delay:.5s}.hero-h1 .word:nth-child(4){animation-delay:.65s}
    @keyframes wordIn{to{opacity:1;transform:none}}
    .hero-h1 .sub{display:block;font-weight:300;font-size:.55em;color:rgba(255,255,255,.5);margin-top:8px}
    .hero-tagline{font-size:clamp(14px,1.6vw,18px);color:rgba(255,255,255,.78);max-width:520px;line-height:1.65;margin-bottom:32px}
    .btn-row{display:flex;gap:12px;flex-wrap:wrap}
    .btn-primary,.btn-ghost{padding:13px 26px;font-size:13px;font-weight:700;border:none;cursor:pointer;transition:transform .2s}
    .btn-primary{background:var(--yellow);color:var(--black)}
    .btn-ghost{background:transparent;color:var(--white);border:1.5px solid rgba(255,255,255,.35)}
    .btn-primary:hover,.btn-ghost:hover{transform:translateY(-2px)}
    #back-btn{position:fixed;top:18px;left:18px;z-index:100;padding:8px 16px;background:rgba(11,45,110,.85);color:var(--white);border:1px solid rgba(245,197,24,.3);font-size:12px;font-weight:600;backdrop-filter:blur(8px)}
    #trust-strip{background:var(--navy);padding:24px clamp(24px,8vw,120px);position:relative;z-index:2}
    .trust-inner{max-width:1200px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:center;gap:24px}
    .trust-item{text-align:center}
    .trust-num{display:block;font-size:22px;font-weight:800;color:var(--yellow)}
    .trust-lbl{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:rgba(255,255,255,.5)}
    #services{padding:clamp(64px,8vh,100px) clamp(24px,8vw,120px);background:var(--black);position:relative;z-index:2}
    .inner{max-width:1200px;margin:0 auto}
    .sect-label{font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--yellow);margin-bottom:14px}
    .sect-title{font-size:clamp(26px,3vw,44px);font-weight:800;color:var(--white);margin-bottom:14px}
    .sect-sub{color:var(--grey-light);max-width:560px;line-height:1.7;margin-bottom:40px}
    .services-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
    .svc-card{background:rgba(11,45,110,.25);border:1px solid rgba(245,197,24,.15);padding:28px 24px;transition:border-color .3s,box-shadow .3s}
    .svc-card:hover{border-color:var(--yellow);box-shadow:0 8px 32px rgba(245,197,24,.08)}
    .svc-num{font-size:10px;font-weight:700;color:rgba(245,197,24,.4);letter-spacing:2px;display:block;margin-bottom:12px}
    .svc-title{font-size:14px;font-weight:700;color:var(--white);margin-bottom:8px;line-height:1.35}
    .svc-desc{font-size:12.5px;color:var(--grey-light);line-height:1.65}
    .reveal{opacity:0;transform:translateY(24px);transition:opacity .65s var(--ease-out),transform .65s var(--ease-out)}
    .reveal.vis{opacity:1;transform:none}
    #cta-band{background:linear-gradient(135deg,var(--navy),var(--black));padding:clamp(56px,7vh,96px) clamp(24px,8vw,120px);text-align:center;position:relative;z-index:2;border-top:1px solid rgba(245,197,24,.15)}
    #cta-band h2{font-size:clamp(24px,2.8vw,38px);font-weight:800;color:var(--white);margin-bottom:16px}
    #cta-band p{color:rgba(255,255,255,.65);max-width:560px;margin:0 auto 32px;line-height:1.7}
    .btn-cta{background:var(--yellow);color:var(--black);padding:14px 28px;font-weight:700;font-size:14px;border:none;display:inline-flex;gap:8px;margin:0 6px}
    footer{background:#12141c;padding:48px clamp(24px,8vw,120px) 28px;position:relative;z-index:2}
    .footer-row{max-width:1200px;margin:0 auto;display:flex;flex-wrap:wrap;gap:32px;justify-content:space-between;padding-bottom:28px;border-bottom:1px solid rgba(255,255,255,.08)}
    .footer-brand h3{color:var(--white);font-size:15px;margin-bottom:8px}
    .footer-brand p{font-size:12px;color:rgba(255,255,255,.4);max-width:220px;line-height:1.6}
    .footer-col h4{font-size:9px;text-transform:uppercase;letter-spacing:2px;color:rgba(245,197,24,.5);margin-bottom:12px}
    .footer-col a,.footer-col p{display:block;font-size:13px;color:rgba(255,255,255,.55);margin-bottom:6px}
    .footer-bottom{max-width:1200px;margin:20px auto 0;font-size:11px;color:rgba(255,255,255,.28)}
  </style>
</head>
<body>
<a id="back-btn" href="index.html">← All Services</a>
<section id="hero">
  ${slides}
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <p class="hero-eyebrow">${cfg.eyebrow}</p>
    <h1 class="hero-h1">${h1html}<span class="sub">${cfg.h1sub}</span></h1>
    <p class="hero-tagline" id="tagline"></p>
    <div class="btn-row">
      <a href="#services" class="btn-primary">Explore Services</a>
      <a href="#cta-band" class="btn-ghost">Contact Us</a>
    </div>
  </div>
</section>
<div id="trust-strip"><div class="trust-inner">
  <div class="trust-item"><span class="trust-num">35+</span><span class="trust-lbl">Years</span></div>
  <div class="trust-item"><span class="trust-num">${cfg.services.length}</span><span class="trust-lbl">Disciplines</span></div>
  <div class="trust-item"><span class="trust-num">100+</span><span class="trust-lbl">Projects</span></div>
  <div class="trust-item"><span class="trust-num">2</span><span class="trust-lbl">Offices</span></div>
</div></div>
<section id="services"><div class="inner">
  <div class="reveal"><span class="sect-label">What We Deliver</span>
  <h2 class="sect-title">${cfg.servicesTitle}</h2>
  <p class="sect-sub">Bluelink Ventures — linking growth from ground up since 1990.</p></div>
  <div class="services-grid">${svcCards}</div>
</div></section>
<section id="cta-band"><div class="reveal">
  <h2>${cfg.cta}</h2><p>${cfg.ctaBody}</p>
  <a href="https://www.bluelinkventuresltd.com/contact" class="btn-cta">Request Consultation</a>
  <a href="https://wa.me/2347065310968?text=Hello%20Bluelink%2C%20${cfg.wa}" class="btn-cta" style="background:transparent;color:var(--white);border:1.5px solid rgba(245,197,24,.5)">WhatsApp</a>
</div></section>
<footer><div class="footer-row">
  <div class="footer-brand"><h3>Bluelink Ventures Ltd</h3><p>"Linking growth from ground up"</p></div>
  <div class="footer-col"><h4>Contact</h4><p>+234 706 531 0968</p><p>bluelinkventuresltd@gmail.com</p></div>
  <div class="footer-col"><h4>Offices</h4><p>Enugu State, Nigeria</p><p>Abuja FCT, Nigeria</p></div>
</div>
<p class="footer-bottom">© 2024 Bluelink Ventures Ltd · SubSite #${cfg.num} of 10 — ${cfg.title}</p></footer>
<script>
(function(){
  const slides=document.querySelectorAll('.kb-slide');let c=0;
  setInterval(()=>{slides[c].classList.remove('active');c=(c+1)%slides.length;slides[c].classList.add('active');},5500);
  const tag='${cfg.tagline.replace(/'/g, "\\'")}';const el=document.getElementById('tagline');let i=0;
  const iv=setInterval(()=>{if(i<tag.length){el.textContent=tag.slice(0,++i);}else clearInterval(iv);},32);
  const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vis');obs.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.reveal,.svc-card').forEach(el=>obs.observe(el));
})();
</script>
<script src="js/particle-engine.js"></script>
<script src="js/hand-gestures.js"></script>
<script src="js/site-boot.js"></script>
</body>
</html>`;
}

const root = path.join(__dirname, '..');
Object.values(DATA).forEach(cfg => {
  fs.writeFileSync(path.join(root, cfg.file), build(cfg), 'utf8');
  console.log('Created', cfg.file);
});
