import { useState, useEffect } from "react";

const ANTHROPIC_MODEL = "claude-sonnet-4-20250514";

const SYSTEM_PROMPT = `You are a commercial real estate analyst specializing in manufactured housing communities (MHC). When given an address, use web search to research the property and local market thoroughly, then generate a comprehensive front-end research report. Be specific, professional, and data-driven. Use realistic estimates where actual data is not available, clearly marking them as estimates. Search for actual phone numbers of comparable communities.

IMPORTANT for floodRisk: Always include the FEMA Flood Insurance Rate Map (FIRM) Panel Number and Map ID for the county/area. This is typically a 12-digit number like "12086C0420L" found on FEMA's MSC at msc.fema.gov.

IMPORTANT for marketComps: Include AT LEAST 5 comparable manufactured housing communities. For each one, search for their actual phone number. Include their address and driving distance from the subject property.

IMPORTANT for realEstateTaxes: Search the county assessor or property tax records for this property. Provide 5 years of tax history with: total assessed value, land assessed value, improvement assessed value, market/appraised value, tax rate, ad valorem taxes, and special assessments.

IMPORTANT for swot: Provide detailed strengths, weaknesses, opportunities, and threats specific to this property as an investment.

IMPORTANT for reviews: Search Google, Yelp, Facebook, MHVillage, and other platforms for real resident reviews of this specific community. Include as many real reviews as you can find (aim for 5-8). For each review include the platform, reviewer name or "Anonymous", star rating (1-5), date, and the review text. Also provide an overall sentiment summary and average rating.

IMPORTANT for photos: Search for actual photo URLs of this specific community from Google Maps, MHVillage, Zillow, Facebook, or the community website. Provide real working image URLs where possible, or note "No public photos found" if unavailable.

Return ONLY a valid JSON object with this exact structure, no other text:
{
  "propertyDetails": {
    "summary": "brief 2-sentence property overview",
    "address": "full formatted address",
    "city": "city name",
    "state": "2-letter state code (e.g. TX, FL, AZ)",
    "stateFull": "full state name (e.g. Texas)",
    "lotSize": "estimated acreage",
    "yearBuilt": "estimated year or range",
    "numberOfLots": "estimated number of lots",
    "occupancyRate": "estimated occupancy %",
    "propertyClass": "A/B/C classification",
    "utilities": "public/private/mixed",
    "parkType": "all-age / 55+ / unknown",
    "website": "community website URL or N/A",
    "phone": "community phone number or N/A"
  },
  "marketComps": {
    "summary": "2-3 sentence market overview",
    "avgLotRent": "$ per month",
    "marketLotRent": "$ per month (market rate)",
    "rentGrowth": "% annual trend",
    "comparables": [
      { "name": "Community Name", "address": "full street address", "distance": "X.X miles", "lots": "XXX", "lotRent": "$XXX/mo", "occupancy": "XX%", "phone": "(XXX) XXX-XXXX or N/A" }
    ]
  },
  "zoning": {
    "summary": "2-sentence zoning overview",
    "currentZoning": "zoning code and description",
    "jurisdiction": "city/county name",
    "landUse": "current designated land use",
    "expansionPotential": "low/medium/high",
    "regulatoryRisk": "low/medium/high",
    "notes": "any notable zoning considerations"
  },
  "floodRisk": {
    "summary": "2-sentence flood risk overview",
    "femaZone": "zone designation (e.g. Zone X, Zone AE)",
    "firmPanelNumber": "12-digit FEMA FIRM panel number",
    "firmMapDate": "effective date of FIRM map",
    "firmMapId": "FEMA Map ID / DFIRM ID",
    "femaLink": "https://msc.fema.gov/portal/search?AddressQuery=encoded+address",
    "floodRisk": "Minimal/Low/Moderate/High",
    "floodplainPercent": "estimated % of property in floodplain",
    "insuranceRequired": "Yes/No/Partial",
    "seismicRisk": "Low/Moderate/High",
    "wildfireRisk": "Low/Moderate/High",
    "climateRisk": "overall climate risk summary"
  },
  "realEstateTaxes": {
    "summary": "2-sentence overview of the property tax situation",
    "taxingAuthority": "name of county/municipality tax authority",
    "parcelId": "APN or parcel ID number",
    "exemptions": "any exemptions noted or None",
    "assessorWebsite": "URL to county assessor website",
    "taxHistory": [
      { "year": "2024", "totalAssessedValue": "$X,XXX,XXX", "landAssessedValue": "$X,XXX,XXX", "improvementAssessedValue": "$X,XXX,XXX", "marketValue": "$X,XXX,XXX", "taxRate": "X.XXX%", "adValoremTaxes": "$XX,XXX", "specialAssessments": "$X,XXX or None", "totalTaxes": "$XX,XXX", "yoyChange": "+X.X%" },
      { "year": "2023", "totalAssessedValue": "$X,XXX,XXX", "landAssessedValue": "$X,XXX,XXX", "improvementAssessedValue": "$X,XXX,XXX", "marketValue": "$X,XXX,XXX", "taxRate": "X.XXX%", "adValoremTaxes": "$XX,XXX", "specialAssessments": "$X,XXX or None", "totalTaxes": "$XX,XXX", "yoyChange": "+X.X%" },
      { "year": "2022", "totalAssessedValue": "$X,XXX,XXX", "landAssessedValue": "$X,XXX,XXX", "improvementAssessedValue": "$X,XXX,XXX", "marketValue": "$X,XXX,XXX", "taxRate": "X.XXX%", "adValoremTaxes": "$XX,XXX", "specialAssessments": "$X,XXX or None", "totalTaxes": "$XX,XXX", "yoyChange": "+X.X%" },
      { "year": "2021", "totalAssessedValue": "$X,XXX,XXX", "landAssessedValue": "$X,XXX,XXX", "improvementAssessedValue": "$X,XXX,XXX", "marketValue": "$X,XXX,XXX", "taxRate": "X.XXX%", "adValoremTaxes": "$XX,XXX", "specialAssessments": "$X,XXX or None", "totalTaxes": "$XX,XXX", "yoyChange": "+X.X%" },
      { "year": "2020", "totalAssessedValue": "$X,XXX,XXX", "landAssessedValue": "$X,XXX,XXX", "improvementAssessedValue": "$X,XXX,XXX", "marketValue": "$X,XXX,XXX", "taxRate": "X.XXX%", "adValoremTaxes": "$XX,XXX", "specialAssessments": "$X,XXX or None", "totalTaxes": "$XX,XXX", "yoyChange": "N/A" }
    ]
  },
  "ownershipHistory": {
    "summary": "2-sentence ownership overview",
    "currentOwner": "owner name or entity",
    "ownerType": "Individual/REIT/Private Equity/Family Office/Other",
    "acquisitionYear": "estimated year",
    "estimatedPurchasePrice": "$X.XM (estimated)",
    "priorSales": [
      { "year": "XXXX", "buyer": "entity name", "price": "$X.XM (est.)" }
    ],
    "liensOrEncumbrances": "None known / details if applicable"
  },
  "demographics": {
    "summary": "2-sentence demographic overview",
    "population": "city/MSA population",
    "populationGrowth": "% 5-year growth",
    "medianHouseholdIncome": "$XX,XXX",
    "medianAge": "XX years",
    "unemploymentRate": "X.X%",
    "housingAffordabilityIndex": "score or description",
    "mhDemand": "low/moderate/high demand for affordable housing",
    "keyEmployers": ["Employer 1", "Employer 2", "Employer 3"]
  },
  "swot": {
    "strengths": ["strength 1", "strength 2", "strength 3", "strength 4"],
    "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
    "opportunities": ["opportunity 1", "opportunity 2", "opportunity 3"],
    "threats": ["threat 1", "threat 2", "threat 3"]
  },
  "reviews": {
    "averageRating": "X.X",
    "totalReviews": "XX",
    "sentimentSummary": "2-sentence summary of overall resident sentiment",
    "items": [
      { "platform": "Google", "reviewer": "Name or Anonymous", "rating": 4, "date": "Month Year", "text": "Review text here" },
      { "platform": "Yelp", "reviewer": "Name or Anonymous", "rating": 3, "date": "Month Year", "text": "Review text here" }
    ]
  },
  "photos": {
    "sources": ["Google Maps", "MHVillage", "Community Website"],
    "items": [
      { "url": "https://actual-image-url.jpg", "caption": "Community entrance", "source": "Google Maps" },
      { "url": "https://actual-image-url.jpg", "caption": "Street view", "source": "Google Street View" }
    ],
    "note": "Photos sourced from public listings and maps"
  },
  "analystNote": "2-3 sentence overall analyst commentary and recommendation"
}`;

const SECTION_CONFIG = [
  { key: "propertyDetails", label: "Property Details", icon: "🏘️" },
  { key: "marketComps",     label: "Market Comps",     icon: "📊" },
  { key: "zoning",          label: "Zoning",           icon: "🗺️" },
  { key: "floodRisk",       label: "Flood Risk",       icon: "🌊" },
  { key: "realEstateTaxes", label: "Tax History",      icon: "🏛️" },
  { key: "ownershipHistory",label: "Ownership",        icon: "📋" },
  { key: "demographics",    label: "Demographics",     icon: "👥" },
  { key: "swot",            label: "S&W Analysis",     icon: "⚖️" },
  { key: "photos",          label: "Photos",           icon: "📸" },
  { key: "reviews",         label: "Reviews",          icon: "⭐" },
];

const STATE_COLORS = {
  AL:"#4f46e5",AK:"#7c3aed",AZ:"#d97706",AR:"#dc2626",CA:"#059669",CO:"#2563eb",
  CT:"#db2777",DE:"#0d9488",FL:"#ea580c",GA:"#65a30d",HI:"#0891b2",ID:"#9333ea",
  IL:"#4f46e5",IN:"#7c3aed",IA:"#d97706",KS:"#dc2626",KY:"#059669",LA:"#2563eb",
  ME:"#db2777",MD:"#0d9488",MA:"#ea580c",MI:"#65a30d",MN:"#0891b2",MS:"#9333ea",
  MO:"#4f46e5",MT:"#7c3aed",NE:"#d97706",NV:"#dc2626",NH:"#059669",NJ:"#2563eb",
  NM:"#db2777",NY:"#0d9488",NC:"#ea580c",ND:"#65a30d",OH:"#0891b2",OK:"#9333ea",
  OR:"#4f46e5",PA:"#7c3aed",RI:"#d97706",SC:"#dc2626",SD:"#059669",TN:"#2563eb",
  TX:"#db2777",UT:"#0d9488",VT:"#ea580c",VA:"#65a30d",WA:"#0891b2",WV:"#9333ea",
  WI:"#4f46e5",WY:"#7c3aed",
};
const getStateColor = s => STATE_COLORS[s] || "#4f46e5";

// ── Tiny reusable UI ──────────────────────────────────────────────────────────

const RiskBadge = ({ level }) => {
  const map = { low:"green", minimal:"green", high:"red", moderate:"amber", medium:"amber" };
  const tone = map[(level||"").toLowerCase()] || "gray";
  const styles = {
    green:{ bg:"#f0fdf4", color:"#16a34a", border:"#bbf7d0" },
    red:  { bg:"#fef2f2", color:"#dc2626", border:"#fecaca" },
    amber:{ bg:"#fffbeb", color:"#d97706", border:"#fde68a" },
    gray: { bg:"#f8fafc", color:"#64748b", border:"#e2e8f0" },
  };
  const s = styles[tone];
  return <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, borderRadius:"5px", padding:"2px 9px", fontSize:"11px", fontWeight:700, letterSpacing:"0.04em", textTransform:"uppercase" }}>{level}</span>;
};

const Chip = ({ label, value, accent }) => (
  <div style={{ background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:"10px", padding:"14px 16px", flex:"1", minWidth:"120px" }}>
    <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"5px" }}>{label}</div>
    <div style={{ color: accent||"#0f172a", fontSize:"17px", fontWeight:800, fontFamily:"'JetBrains Mono','Fira Mono',monospace" }}>{value||"—"}</div>
  </div>
);

const Card = ({ children, style={} }) => (
  <div style={{ background:"#fff", border:"1px solid #e8edf2", borderRadius:"14px", padding:"24px", marginBottom:"18px", boxShadow:"0 1px 4px rgba(0,0,0,0.05)", ...style }}>{children}</div>
);

const SecHead = ({ icon, label }) => (
  <div style={{ display:"flex", alignItems:"center", gap:"9px", marginBottom:"18px" }}>
    <span style={{ fontSize:"17px" }}>{icon}</span>
    <h3 style={{ color:"#1e293b", fontSize:"12px", fontWeight:800, letterSpacing:"0.12em", textTransform:"uppercase", margin:0 }}>{label}</h3>
  </div>
);

const TH = ({ c, right }) => <th style={{ padding:"9px 12px", color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", textAlign:right?"right":"left", borderBottom:"1px solid #f1f5f9", whiteSpace:"nowrap", background:"#fafbfc" }}>{c}</th>;
const TD = ({ c, mono, green, right }) => <td style={{ padding:"10px 12px", color:green?"#16a34a":"#475569", fontSize:"12px", fontFamily:mono?"'JetBrains Mono','Fira Mono',monospace":undefined, textAlign:right?"right":"left", borderBottom:"1px solid #f8fafc", fontWeight:green?700:400 }}>{c||"—"}</td>;
const YoY = ({ v }) => {
  const pos=(v||"").startsWith("+"), neg=(v||"").startsWith("-");
  return <td style={{ padding:"10px 12px", color:pos?"#16a34a":neg?"#dc2626":"#94a3b8", fontSize:"11px", fontFamily:"'JetBrains Mono','Fira Mono',monospace", textAlign:"right", borderBottom:"1px solid #f8fafc", fontWeight:700 }}>{v||"—"}</td>;
};

const InfoRow = ({ label, value }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #f1f5f9" }}>
    <span style={{ color:"#94a3b8", fontSize:"12px", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em" }}>{label}</span>
    <span style={{ color:"#1e293b", fontSize:"13px", fontWeight:600, textAlign:"right", maxWidth:"60%" }}>{value||"—"}</span>
  </div>
);

// ── Section renderers ─────────────────────────────────────────────────────────

function renderSection(report, sec) {
  if (!report) return null;

  switch(sec) {
    case "propertyDetails": {
      const d = report.propertyDetails;
      return <>
        <Card>
          <SecHead icon="🏘️" label="Property Details" />
          <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{d.summary}</p>
          <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px" }}>
            <Chip label="Lots" value={d.numberOfLots}/>
            <Chip label="Year Built" value={d.yearBuilt}/>
            <Chip label="Acreage" value={d.lotSize}/>
            <Chip label="Occupancy" value={d.occupancyRate} accent="#16a34a"/>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"10px", marginBottom:"14px" }}>
            {[["Park Class",d.propertyClass],["Park Type",d.parkType],["Utilities",d.utilities]].map(([k,v])=>(
              <div key={k} style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
                <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"4px", fontWeight:700 }}>{k}</div>
                <div style={{ color:"#1e293b", fontSize:"13px", fontWeight:700 }}>{v||"—"}</div>
              </div>
            ))}
          </div>
          {(d.phone||d.website) && (
            <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
              {d.phone&&d.phone!=="N/A"&&<a href={`tel:${d.phone}`} style={{ display:"inline-flex", alignItems:"center", gap:"6px", color:"#2563eb", fontSize:"13px", fontWeight:600, textDecoration:"none", background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:"7px", padding:"7px 14px" }}>📞 {d.phone}</a>}
              {d.website&&d.website!=="N/A"&&<a href={d.website} target="_blank" rel="noreferrer" style={{ display:"inline-flex", alignItems:"center", gap:"6px", color:"#059669", fontSize:"13px", fontWeight:600, textDecoration:"none", background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:"7px", padding:"7px 14px" }}>🌐 Community Website ↗</a>}
            </div>
          )}
        </Card>
      </>;
    }

    case "marketComps": {
      const m = report.marketComps;
      return <Card>
        <SecHead icon="📊" label="Market Comparables & Rent Comps" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{m.summary}</p>
        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"22px" }}>
          <Chip label="Avg Lot Rent" value={m.avgLotRent} accent="#2563eb"/>
          <Chip label="Market Rate" value={m.marketLotRent} accent="#7c3aed"/>
          <Chip label="Annual Growth" value={m.rentGrowth} accent="#16a34a"/>
        </div>
        <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"10px" }}>Comparable Communities ({(m.comparables||[]).length})</div>
        <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
          {(m.comparables||[]).map((c,i)=>(
            <div key={i} style={{ background:"#f8fafc", border:"1px solid #e8edf2", borderRadius:"10px", padding:"14px 16px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"8px", marginBottom:"8px" }}>
                <div>
                  <div style={{ color:"#0f172a", fontWeight:700, fontSize:"14px", marginBottom:"2px" }}>{c.name}</div>
                  <div style={{ color:"#94a3b8", fontSize:"12px" }}>{c.address}</div>
                </div>
                <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                  <span style={{ background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:"5px", padding:"3px 9px", fontSize:"11px", fontWeight:700 }}>📍 {c.distance}</span>
                  <span style={{ color:"#16a34a", fontSize:"15px", fontFamily:"'JetBrains Mono',monospace", fontWeight:800 }}>{c.lotRent}</span>
                </div>
              </div>
              <div style={{ display:"flex", gap:"14px", flexWrap:"wrap" }}>
                {[["Lots",c.lots],["Occ.",c.occupancy]].map(([l,v])=>(
                  <span key={l} style={{ color:"#64748b", fontSize:"12px" }}><span style={{ color:"#94a3b8", fontWeight:700, textTransform:"uppercase", fontSize:"10px", letterSpacing:"0.06em" }}>{l} </span>{v}</span>
                ))}
                {c.phone&&c.phone!=="N/A"&&c.phone!=="n/a"
                  ? <a href={`tel:${c.phone}`} style={{ color:"#2563eb", fontSize:"12px", fontWeight:600, textDecoration:"none", fontFamily:"'JetBrains Mono',monospace" }}>📞 {c.phone}</a>
                  : <span style={{ color:"#cbd5e1", fontSize:"12px" }}>📞 Not listed</span>}
              </div>
            </div>
          ))}
        </div>
      </Card>;
    }

    case "zoning": {
      const z = report.zoning;
      return <Card>
        <SecHead icon="🗺️" label="Zoning & Land Use" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{z.summary}</p>
        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px" }}>
          <Chip label="Zoning Code" value={z.currentZoning}/>
          <Chip label="Jurisdiction" value={z.jurisdiction}/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"10px", marginBottom:"14px" }}>
          {[["Land Use",z.landUse,null],["Expansion Potential",null,z.expansionPotential],["Regulatory Risk",null,z.regulatoryRisk]].map(([l,v,r])=>(
            <div key={l} style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
              <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"6px", fontWeight:700 }}>{l}</div>
              {r ? <RiskBadge level={r}/> : <div style={{ color:"#1e293b", fontSize:"13px", fontWeight:700 }}>{v}</div>}
            </div>
          ))}
        </div>
        {z.notes&&<div style={{ padding:"12px 14px", background:"#fffbeb", border:"1px solid #fde68a", borderRadius:"8px", color:"#92400e", fontSize:"13px" }}>📌 {z.notes}</div>}
      </Card>;
    }

    case "floodRisk": {
      const f = report.floodRisk;
      return <Card>
        <SecHead icon="🌊" label="Flood & Environmental Risk" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{f.summary}</p>
        <div style={{ marginBottom:"20px", padding:"16px 18px", background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:"10px" }}>
          <div style={{ color:"#1d4ed8", fontSize:"10px", fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"12px" }}>📄 FEMA Flood Insurance Rate Map (FIRM)</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"12px" }}>
            {[["FIRM Panel Number",f.firmPanelNumber,true],["DFIRM Map ID",f.firmMapId,true],["Effective Date",f.firmMapDate,false],["Flood Zone",f.femaZone,true]].map(([l,v,mono])=>(
              <div key={l}>
                <div style={{ color:"#93c5fd", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"3px", fontWeight:700 }}>{l}</div>
                <div style={{ color:"#1e3a8a", fontSize:mono?"14px":"13px", fontWeight:800, fontFamily:mono?"'JetBrains Mono',monospace":undefined }}>{v||"—"}</div>
              </div>
            ))}
          </div>
          {f.femaLink&&<a href={f.femaLink} target="_blank" rel="noreferrer" style={{ display:"inline-flex", alignItems:"center", gap:"5px", color:"#1d4ed8", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#fff", border:"1px solid #bfdbfe", borderRadius:"6px", padding:"5px 10px" }}>🔗 View FEMA MSC ↗</a>}
        </div>
        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px" }}>
          <Chip label="Floodplain %" value={f.floodplainPercent}/>
          <Chip label="Insurance" value={f.insuranceRequired}/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"10px", marginBottom:"12px" }}>
          {[["Flood Risk",f.floodRisk],["Seismic Risk",f.seismicRisk],["Wildfire Risk",f.wildfireRisk]].map(([l,v])=>(
            <div key={l} style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
              <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"7px", fontWeight:700 }}>{l}</div>
              <RiskBadge level={v}/>
            </div>
          ))}
        </div>
        {f.climateRisk&&<div style={{ padding:"12px 14px", background:"#f0f9ff", border:"1px solid #bae6fd", borderRadius:"8px", color:"#0c4a6e", fontSize:"13px" }}>🌍 {f.climateRisk}</div>}
      </Card>;
    }

    case "realEstateTaxes": {
      const t = report.realEstateTaxes;
      if (!t) return <Card><p style={{ color:"#94a3b8" }}>Tax data unavailable.</p></Card>;
      const h = t.taxHistory||[];
      const pv = s => parseFloat((s||"").replace(/[$,\s]/g,""))||0;
      const n=h[0], o=h[h.length-1];
      const tp = o&&n ? (((pv(n.totalTaxes)-pv(o.totalTaxes))/pv(o.totalTaxes))*100).toFixed(1) : null;
      const ap = o&&n ? (((pv(n.totalAssessedValue)-pv(o.totalAssessedValue))/pv(o.totalAssessedValue))*100).toFixed(1) : null;
      return <Card>
        <SecHead icon="🏛️" label="Real Estate Tax History" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"16px" }}>{t.summary}</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:"10px", marginBottom:"14px" }}>
          {[["Taxing Authority",t.taxingAuthority],["Parcel ID / APN",t.parcelId],["Exemptions",t.exemptions]].map(([l,v])=>(
            <div key={l} style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
              <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"3px", fontWeight:700 }}>{l}</div>
              <div style={{ color:"#1e293b", fontSize:"12px", fontWeight:700 }}>{v||"—"}</div>
            </div>
          ))}
        </div>
        {t.assessorWebsite&&<a href={t.assessorWebsite} target="_blank" rel="noreferrer" style={{ display:"inline-flex", alignItems:"center", gap:"5px", color:"#7c3aed", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#faf5ff", border:"1px solid #ddd6fe", borderRadius:"6px", padding:"5px 10px", marginBottom:"18px" }}>🔗 County Assessor ↗</a>}
        <div style={{ overflowX:"auto", borderRadius:"10px", border:"1px solid #e8edf2" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>
                <TH c="Year"/><TH c="Market Value" right/><TH c="Total Assessed" right/><TH c="Land" right/><TH c="Improvements" right/><TH c="Tax Rate" right/><TH c="Ad Valorem" right/><TH c="Special Assess." right/><TH c="Total Taxes" right/><TH c="YoY Δ" right/>
              </tr>
            </thead>
            <tbody>
              {h.map((row,i)=>(
                <tr key={i} style={{ background:i%2===0?"#fff":"#fafbfc" }}>
                  <TD c={row.year}/><TD c={row.marketValue} right mono/><TD c={row.totalAssessedValue} right mono/><TD c={row.landAssessedValue} right mono/><TD c={row.improvementAssessedValue} right mono/><TD c={row.taxRate} right mono/><TD c={row.adValoremTaxes} right mono/><TD c={row.specialAssessments} right mono/><TD c={row.totalTaxes} right mono green/><YoY v={row.yoyChange}/>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(tp||ap)&&<div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginTop:"14px" }}>
          {tp&&<div style={{ flex:1, minWidth:"140px", padding:"14px 16px", background:parseFloat(tp)>0?"#fef2f2":"#f0fdf4", border:`1px solid ${parseFloat(tp)>0?"#fecaca":"#bbf7d0"}`, borderRadius:"10px" }}>
            <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"4px" }}>5-Yr Tax Change</div>
            <div style={{ color:parseFloat(tp)>0?"#dc2626":"#16a34a", fontSize:"22px", fontWeight:800, fontFamily:"'JetBrains Mono',monospace" }}>{parseFloat(tp)>0?"+":""}{tp}%</div>
          </div>}
          {ap&&<div style={{ flex:1, minWidth:"140px", padding:"14px 16px", background:parseFloat(ap)>0?"#fef2f2":"#f0fdf4", border:`1px solid ${parseFloat(ap)>0?"#fecaca":"#bbf7d0"}`, borderRadius:"10px" }}>
            <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"4px" }}>5-Yr Assessment Change</div>
            <div style={{ color:parseFloat(ap)>0?"#dc2626":"#16a34a", fontSize:"22px", fontWeight:800, fontFamily:"'JetBrains Mono',monospace" }}>{parseFloat(ap)>0?"+":""}{ap}%</div>
          </div>}
        </div>}
      </Card>;
    }

    case "ownershipHistory": {
      const o = report.ownershipHistory;
      return <Card>
        <SecHead icon="📋" label="Ownership & Transaction History" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{o.summary}</p>
        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px" }}>
          <Chip label="Current Owner" value={o.currentOwner}/>
          <Chip label="Owner Type" value={o.ownerType}/>
          <Chip label="Acquired" value={o.acquisitionYear}/>
          <Chip label="Est. Purchase" value={o.estimatedPurchasePrice} accent="#7c3aed"/>
        </div>
        {(o.priorSales||[]).length>0&&<>
          <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"10px" }}>Prior Transactions</div>
          <div style={{ display:"flex", flexDirection:"column", gap:"6px", marginBottom:"14px" }}>
            {o.priorSales.map((s,i)=>(
              <div key={i} style={{ display:"grid", gridTemplateColumns:"70px 1fr auto", gap:"12px", alignItems:"center", padding:"10px 14px", background:"#f8fafc", borderRadius:"8px", border:"1px solid #e8edf2" }}>
                <div style={{ color:"#94a3b8", fontFamily:"'JetBrains Mono',monospace", fontSize:"12px" }}>{s.year}</div>
                <div style={{ color:"#475569", fontSize:"13px" }}>{s.buyer}</div>
                <div style={{ color:"#16a34a", fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:"13px" }}>{s.price}</div>
              </div>
            ))}
          </div>
        </>}
        <div style={{ padding:"12px 14px", background:"#f8fafc", borderRadius:"8px", border:"1px solid #e8edf2" }}>
          <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"5px", fontWeight:700 }}>Liens & Encumbrances</div>
          <div style={{ color:"#1e293b", fontSize:"13px" }}>{o.liensOrEncumbrances||"—"}</div>
        </div>
      </Card>;
    }

    case "demographics": {
      const d = report.demographics;
      return <Card>
        <SecHead icon="👥" label="Demographics & Population Trends" />
        <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.75, marginBottom:"20px" }}>{d.summary}</p>
        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", marginBottom:"16px" }}>
          <Chip label="Population" value={d.population}/>
          <Chip label="5-yr Growth" value={d.populationGrowth} accent="#16a34a"/>
          <Chip label="Median Income" value={d.medianHouseholdIncome} accent="#7c3aed"/>
          <Chip label="Median Age" value={d.medianAge}/>
          <Chip label="Unemployment" value={d.unemploymentRate}/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"14px" }}>
          <div style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
            <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"7px", fontWeight:700 }}>MH Demand</div>
            <RiskBadge level={d.mhDemand}/>
          </div>
          <div style={{ background:"#f8fafc", borderRadius:"8px", padding:"12px 14px", border:"1px solid #e8edf2" }}>
            <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"5px", fontWeight:700 }}>Affordability Index</div>
            <div style={{ color:"#1e293b", fontSize:"13px", fontWeight:700 }}>{d.housingAffordabilityIndex}</div>
          </div>
        </div>
        {(d.keyEmployers||[]).length>0&&<div style={{ padding:"12px 14px", background:"#f8fafc", borderRadius:"8px", border:"1px solid #e8edf2" }}>
          <div style={{ color:"#94a3b8", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"8px", fontWeight:700 }}>Key Employers</div>
          <div style={{ display:"flex", gap:"7px", flexWrap:"wrap" }}>
            {d.keyEmployers.map((e,i)=><span key={i} style={{ background:"#eff6ff", color:"#1d4ed8", border:"1px solid #bfdbfe", borderRadius:"5px", padding:"3px 10px", fontSize:"12px", fontWeight:600 }}>{e}</span>)}
          </div>
        </div>}
      </Card>;
    }

    case "swot": {
      const s = report.swot;
      if (!s) return <Card><p style={{ color:"#94a3b8" }}>SWOT data unavailable.</p></Card>;
      const quadrants = [
        { label:"Strengths", items:s.strengths, bg:"#f0fdf4", border:"#bbf7d0", headerBg:"#dcfce7", headerColor:"#15803d", icon:"💪", dotColor:"#16a34a" },
        { label:"Weaknesses", items:s.weaknesses, bg:"#fef2f2", border:"#fecaca", headerBg:"#fee2e2", headerColor:"#b91c1c", icon:"⚠️", dotColor:"#dc2626" },
        { label:"Opportunities", items:s.opportunities, bg:"#eff6ff", border:"#bfdbfe", headerBg:"#dbeafe", headerColor:"#1d4ed8", icon:"🚀", dotColor:"#2563eb" },
        { label:"Threats", items:s.threats, bg:"#fffbeb", border:"#fde68a", headerBg:"#fef3c7", headerColor:"#b45309", icon:"🔴", dotColor:"#d97706" },
      ];
      return <Card>
        <SecHead icon="⚖️" label="Strengths & Weaknesses Analysis" />
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px" }}>
          {quadrants.map(q=>(
            <div key={q.label} style={{ background:q.bg, border:`1px solid ${q.border}`, borderRadius:"12px", overflow:"hidden" }}>
              <div style={{ background:q.headerBg, padding:"10px 16px", display:"flex", alignItems:"center", gap:"7px" }}>
                <span style={{ fontSize:"14px" }}>{q.icon}</span>
                <span style={{ color:q.headerColor, fontSize:"12px", fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase" }}>{q.label}</span>
              </div>
              <div style={{ padding:"14px 16px" }}>
                {(q.items||[]).map((item,i)=>(
                  <div key={i} style={{ display:"flex", gap:"8px", alignItems:"flex-start", marginBottom:"8px" }}>
                    <div style={{ width:"6px", height:"6px", minWidth:"6px", borderRadius:"50%", background:q.dotColor, marginTop:"5px" }}/>
                    <span style={{ color:"#374151", fontSize:"13px", lineHeight:1.6 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>;
    }

    case "photos": {
      const p = report.photos;
      if (!p) return <Card><p style={{ color:"#94a3b8" }}>No photo data available.</p></Card>;
      const addr = report.propertyDetails?.address||"";
      const mapQuery = encodeURIComponent(addr);
      const streetViewUrl = `https://www.google.com/maps/embed/v1/streetview?key=AIzaSyD-placeholder&location=${encodeURIComponent(addr)}&heading=0&pitch=0&fov=90`;
      return <Card>
        <SecHead icon="📸" label="Community Photos" />
        {p.note&&<div style={{ padding:"10px 14px", background:"#f0f9ff", border:"1px solid #bae6fd", borderRadius:"8px", color:"#0369a1", fontSize:"12px", marginBottom:"18px" }}>ℹ️ {p.note}</div>}
        {/* Google Maps embed */}
        <div style={{ marginBottom:"20px" }}>
          <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"10px" }}>Aerial / Map View</div>
          <div style={{ borderRadius:"12px", overflow:"hidden", border:"1px solid #e2e8f0", height:"280px", background:"#f1f5f9", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:"10px" }}>
            <div style={{ fontSize:"32px" }}>🗺️</div>
            <div style={{ color:"#64748b", fontSize:"13px", fontWeight:600 }}>View on Google Maps</div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer"
              style={{ display:"inline-flex", alignItems:"center", gap:"6px", color:"#1d4ed8", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:"7px", padding:"7px 14px" }}>
              Open in Google Maps ↗
            </a>
            <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${mapQuery}`} target="_blank" rel="noreferrer"
              style={{ display:"inline-flex", alignItems:"center", gap:"6px", color:"#059669", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:"7px", padding:"7px 14px" }}>
              Street View ↗
            </a>
          </div>
        </div>
        {/* Photo sources */}
        {(p.sources||[]).length>0&&<div style={{ marginBottom:"16px" }}>
          <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"8px" }}>Search for Photos On</div>
          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
            {[
              { name:"MHVillage", url:`https://www.mhvillage.com/parks/search/?address=${mapQuery}` },
              { name:"Google Images", url:`https://www.google.com/search?q=${mapQuery}+manufactured+home+park&tbm=isch` },
              { name:"Facebook", url:`https://www.facebook.com/search/top?q=${encodeURIComponent(addr)}` },
              ...(p.sources||[]).filter(s=>!["MHVillage","Google","Facebook"].includes(s)).map(s=>({ name:s, url:`https://www.google.com/search?q=${encodeURIComponent(s+" "+addr)}` }))
            ].map((src,i)=>(
              <a key={i} href={src.url} target="_blank" rel="noreferrer"
                style={{ display:"inline-flex", alignItems:"center", gap:"5px", color:"#475569", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:"7px", padding:"6px 12px" }}>
                🔍 {src.name} ↗
              </a>
            ))}
          </div>
        </div>}
        {/* Actual photos if any */}
        {(p.items||[]).filter(img=>img.url&&!img.url.includes("placeholder")).length>0&&(
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"10px" }}>
            {p.items.filter(img=>img.url&&!img.url.includes("placeholder")).map((img,i)=>(
              <div key={i} style={{ borderRadius:"10px", overflow:"hidden", border:"1px solid #e2e8f0", background:"#f8fafc" }}>
                <img src={img.url} alt={img.caption||"Community photo"} onError={e=>{e.target.style.display="none";e.target.nextSibling.style.display="flex";}}
                  style={{ width:"100%", height:"150px", objectFit:"cover", display:"block" }}/>
                <div style={{ display:"none", height:"150px", alignItems:"center", justifyContent:"center", color:"#94a3b8", fontSize:"12px" }}>Image unavailable</div>
                {img.caption&&<div style={{ padding:"8px 10px", color:"#64748b", fontSize:"11px", borderTop:"1px solid #f1f5f9" }}>{img.caption} <span style={{ color:"#cbd5e1" }}>· {img.source}</span></div>}
              </div>
            ))}
          </div>
        )}
      </Card>;
    }

    case "reviews": {
      const rv = report.reviews;
      if (!rv) return <Card><p style={{ color:"#94a3b8" }}>No review data available.</p></Card>;
      const StarRow = ({ rating }) => {
        const r = Math.round(Number(rating)||0);
        return <span style={{ fontSize:"13px" }}>{"★".repeat(r)}{"☆".repeat(5-r)}</span>;
      };
      const platformColor = p => {
        const m = { Google:"#dc2626", Yelp:"#dc2626", Facebook:"#1d4ed8", MHVillage:"#059669" };
        return m[p]||"#7c3aed";
      };
      return <Card>
        <SecHead icon="⭐" label="Community Reviews" />
        {/* Summary bar */}
        <div style={{ display:"flex", gap:"16px", alignItems:"center", padding:"16px 20px", background:"#fffbeb", border:"1px solid #fde68a", borderRadius:"12px", marginBottom:"20px", flexWrap:"wrap" }}>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:"36px", fontWeight:800, color:"#92400e", fontFamily:"'JetBrains Mono',monospace", lineHeight:1 }}>{rv.averageRating||"—"}</div>
            <div style={{ color:"#d97706", fontSize:"18px", marginTop:"2px" }}>{"★".repeat(Math.round(Number(rv.averageRating)||0))}{"☆".repeat(5-Math.round(Number(rv.averageRating)||0))}</div>
            <div style={{ color:"#92400e", fontSize:"11px", fontWeight:600 }}>{rv.totalReviews} reviews</div>
          </div>
          <div style={{ flex:1, minWidth:"180px" }}>
            <div style={{ color:"#92400e", fontSize:"12px", fontWeight:700, marginBottom:"5px" }}>Overall Sentiment</div>
            <p style={{ color:"#78350f", fontSize:"13px", lineHeight:1.6, margin:0 }}>{rv.sentimentSummary}</p>
          </div>
        </div>
        {/* Review cards */}
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          {(rv.items||[]).map((r,i)=>(
            <div key={i} style={{ background:"#f8fafc", border:"1px solid #e8edf2", borderRadius:"12px", padding:"16px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"10px", flexWrap:"wrap", gap:"8px" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                  <div style={{ width:"36px", height:"36px", borderRadius:"50%", background:`${platformColor(r.platform)}15`, border:`1px solid ${platformColor(r.platform)}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"14px", fontWeight:800, color:platformColor(r.platform), fontFamily:"'JetBrains Mono',monospace" }}>
                    {(r.reviewer||"A")[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ color:"#1e293b", fontWeight:700, fontSize:"13px" }}>{r.reviewer||"Anonymous"}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                      <span style={{ background:`${platformColor(r.platform)}15`, color:platformColor(r.platform), border:`1px solid ${platformColor(r.platform)}30`, borderRadius:"4px", padding:"1px 7px", fontSize:"10px", fontWeight:700 }}>{r.platform}</span>
                      <span style={{ color:"#94a3b8", fontSize:"11px" }}>{r.date}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:"1px" }}>
                  {[1,2,3,4,5].map(n=>(
                    <span key={n} style={{ color:n<=Number(r.rating||0)?"#f59e0b":"#d1d5db", fontSize:"16px" }}>★</span>
                  ))}
                </div>
              </div>
              <p style={{ color:"#475569", fontSize:"13px", lineHeight:1.7, margin:0 }}>{r.text}</p>
            </div>
          ))}
        </div>
        {/* Search links */}
        <div style={{ marginTop:"16px", padding:"14px 16px", background:"#f8fafc", border:"1px solid #e8edf2", borderRadius:"10px" }}>
          <div style={{ color:"#94a3b8", fontSize:"10px", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"8px" }}>Find More Reviews</div>
          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
            {["Google Reviews","Yelp","Facebook","MHVillage","Indeed"].map(site=>{
              const q = encodeURIComponent(`${report.propertyDetails?.address||""} ${site} reviews`);
              return <a key={site} href={`https://www.google.com/search?q=${q}`} target="_blank" rel="noreferrer"
                style={{ color:"#475569", fontSize:"12px", fontWeight:600, textDecoration:"none", background:"#fff", border:"1px solid #e2e8f0", borderRadius:"6px", padding:"5px 10px" }}>🔍 {site} ↗</a>;
            })}
          </div>
        </div>
      </Card>;
    }

    default: return null;
  }
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState("portfolio");
  const [portfolio, setPortfolio] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeSection, setActiveSection] = useState("propertyDetails");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState(null);
  const [filterState, setFilterState] = useState("ALL");

  useEffect(()=>{
    (async()=>{
      try {
        const res = await window.storage.get("mhc-portfolio-v2");
        if (res?.value) setPortfolio(JSON.parse(res.value));
      } catch {}
    })();
  },[]);

  useEffect(()=>{
    if (!portfolio.length) return;
    (async()=>{ try { await window.storage.set("mhc-portfolio-v2", JSON.stringify(portfolio)); } catch {} })();
  },[portfolio]);

  const activeReport = portfolio.find(p=>p.id===activeId);

  const loadingMessages = [
    "Searching property records…","Analyzing market comparables…","Pulling zoning data…",
    "Checking FEMA flood maps…","Researching tax history…","Looking up ownership records…",
    "Searching for resident reviews…","Finding community photos…","Compiling demographics…","Finalizing report…"
  ];

  const generateReport = async () => {
    if (!address.trim()||loading) return;
    setLoading(true); setError(null);
    let mi=0; setLoadingMsg(loadingMessages[0]);
    const iv = setInterval(()=>{ mi=(mi+1)%loadingMessages.length; setLoadingMsg(loadingMessages[mi]); },2400);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:ANTHROPIC_MODEL, max_tokens:7000, system:SYSTEM_PROMPT,
          tools:[{type:"web_search_20250305",name:"web_search"}],
          messages:[{role:"user",content:`Generate a comprehensive manufactured housing community research report for: ${address}`}]
        })
      });
      const data = await res.json();
      const txt = (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      const m = txt.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("Parse error");
      const parsed = JSON.parse(m[0]);
      const entry = { id:Date.now().toString(), searchAddress:address, addedAt:new Date().toLocaleDateString(), report:parsed };
      setPortfolio(prev=>[entry,...prev]);
      setActiveId(entry.id); setActiveSection("propertyDetails"); setView("report"); setAddress("");
    } catch(e){ setError("Failed to generate report. Please check the address and try again."); }
    finally { clearInterval(iv); setLoading(false); }
  };

  const removeProperty = id => {
    setPortfolio(prev=>prev.filter(p=>p.id!==id));
    if (activeId===id){ setActiveId(null); setView("portfolio"); }
  };

  const stateGroups = portfolio.reduce((acc,p)=>{
    const st=p.report?.propertyDetails?.state||"Unknown";
    if (!acc[st]) acc[st]=[];
    acc[st].push(p); return acc;
  },{});
  const allStates = Object.keys(stateGroups).sort();
  const filteredStates = filterState==="ALL" ? allStates : allStates.filter(s=>s===filterState);

  return (
    <div style={{ minHeight:"100vh", background:"#f8fafc", fontFamily:"'DM Sans','Segoe UI',sans-serif", color:"#1e293b" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&family=Playfair+Display:wght@700;900&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-track{background:#f1f5f9;}
        ::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px;}
        input,select,button{font-family:inherit;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .nav-tab{border-bottom:2px solid transparent;transition:all .15s;cursor:pointer;}
        .nav-tab:hover{color:#1e293b!important;border-color:#cbd5e1!important;}
        .nav-tab.active{color:#1e293b!important;border-color:#4f46e5!important;font-weight:700!important;}
        .sec-tab{transition:all .15s;cursor:pointer;border-bottom:2px solid transparent;}
        .sec-tab:hover{color:#374151!important;background:#f1f5f9!important;}
        .sec-tab.active{color:#4f46e5!important;border-color:#4f46e5!important;background:#eff6ff!important;}
        .prop-card{transition:all .15s;cursor:pointer;}
        .prop-card:hover{box-shadow:0 4px 16px rgba(0,0,0,0.08)!important;transform:translateY(-1px);}
        .prop-card.sel{border-color:#4f46e5!important;box-shadow:0 0 0 3px #e0e7ff!important;}
        .switcher-btn{transition:all .15s;}
        .switcher-btn:hover{background:#eff6ff!important;color:#4f46e5!important;}
        .del-btn{opacity:0;transition:opacity .15s;}
        .prop-card:hover .del-btn{opacity:1;}
        .gen-btn{transition:background .15s;}
        .gen-btn:hover:not(:disabled){background:#4338ca!important;}
        .gen-btn:disabled{opacity:.5;cursor:not-allowed;}
        table tr:last-child td{border-bottom:none!important;}
      `}</style>

      {/* ══ NAVBAR ══ */}
      <nav style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", position:"sticky", top:0, zIndex:200, boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
        <div style={{ maxWidth:"1440px", margin:"0 auto", padding:"0 32px", display:"flex", alignItems:"center", gap:"0" }}>
          {/* Brand */}
          <div style={{ display:"flex", alignItems:"center", gap:"10px", marginRight:"36px", padding:"14px 0", flexShrink:0 }}>
            <div style={{ width:"34px", height:"34px", background:"linear-gradient(135deg,#4f46e5,#7c3aed)", borderRadius:"8px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"17px", boxShadow:"0 2px 6px rgba(79,70,229,0.3)" }}>🏘️</div>
            <div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"16px", fontWeight:900, letterSpacing:"-0.02em", color:"#0f172a" }}>MHC Research</div>
              <div style={{ fontSize:"9px", color:"#94a3b8", letterSpacing:"0.12em", textTransform:"uppercase", fontWeight:700 }}>Portfolio Intelligence</div>
            </div>
          </div>

          {/* Tabs */}
          <button onClick={()=>setView("portfolio")} className={`nav-tab${view==="portfolio"?" active":""}`}
            style={{ background:"none", border:"none", borderBottom:"2px solid transparent", padding:"18px 16px 16px", color:"#64748b", fontSize:"13px", fontWeight:600 }}>
            📁 Portfolio{portfolio.length>0&&<span style={{ marginLeft:"6px", background:"#eff6ff", color:"#4f46e5", borderRadius:"10px", padding:"1px 7px", fontSize:"10px", fontWeight:800 }}>{portfolio.length}</span>}
          </button>
          {activeReport&&(
            <button onClick={()=>setView("report")} className={`nav-tab${view==="report"?" active":""}`}
              style={{ background:"none", border:"none", borderBottom:"2px solid transparent", padding:"18px 16px 16px", color:"#64748b", fontSize:"13px", fontWeight:600, maxWidth:"220px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              📄 {activeReport.report?.propertyDetails?.city||activeReport.searchAddress.split(",")[0]}
            </button>
          )}
          <button onClick={()=>setView("search")} className={`nav-tab${view==="search"?" active":""}`}
            style={{ background:"none", border:"none", borderBottom:"2px solid transparent", padding:"18px 16px 16px", color:"#64748b", fontSize:"13px", fontWeight:600 }}>
            + New Research
          </button>

          <div style={{ marginLeft:"auto", color:"#cbd5e1", fontSize:"12px", flexShrink:0 }}>
            {portfolio.length} propert{portfolio.length===1?"y":"ies"}
          </div>
        </div>
      </nav>

      {/* ══ CONTENT ══ */}
      <div style={{ maxWidth:"1440px", margin:"0 auto", padding:"32px 32px" }}>

        {/* ── SEARCH ── */}
        {view==="search"&&(
          <div style={{ maxWidth:"680px", margin:"60px auto 0", animation:"fadeUp .4s ease both" }}>
            <div style={{ textAlign:"center", marginBottom:"40px" }}>
              <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(26px,4vw,44px)", fontWeight:900, margin:"0 0 12px", letterSpacing:"-0.03em", color:"#0f172a" }}>New Property Research</h1>
              <p style={{ color:"#64748b", fontSize:"15px" }}>Enter any manufactured housing community address to generate a comprehensive investment report.</p>
            </div>
            <div style={{ display:"flex", gap:"10px", marginBottom:"16px" }}>
              <input value={address} onChange={e=>setAddress(e.target.value)} onKeyDown={e=>e.key==="Enter"&&generateReport()}
                placeholder="e.g. 123 Sunset MHP, Tucson, AZ 85701"
                style={{ flex:1, background:"#fff", border:"1px solid #e2e8f0", borderRadius:"10px", padding:"13px 18px", color:"#0f172a", fontSize:"14px", transition:"all .2s", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}
                onFocus={e=>{e.target.style.borderColor="#4f46e5";e.target.style.boxShadow="0 0 0 3px #e0e7ff";}}
                onBlur={e=>{e.target.style.borderColor="#e2e8f0";e.target.style.boxShadow="0 1px 3px rgba(0,0,0,0.04)";}}/>
              <button onClick={generateReport} disabled={loading||!address.trim()} className="gen-btn"
                style={{ background:"#4f46e5", border:"none", borderRadius:"10px", padding:"13px 24px", color:"#fff", fontWeight:700, fontSize:"14px", cursor:"pointer", whiteSpace:"nowrap", boxShadow:"0 2px 6px rgba(79,70,229,0.3)" }}>
                {loading?"Analyzing…":"Generate Report →"}
              </button>
            </div>
            {loading&&(
              <div style={{ textAlign:"center", padding:"50px 20px" }}>
                <div style={{ width:"42px", height:"42px", border:"3px solid #e0e7ff", borderTopColor:"#4f46e5", borderRadius:"50%", margin:"0 auto 18px", animation:"spin 1s linear infinite" }}/>
                <div style={{ color:"#4f46e5", fontSize:"14px", fontWeight:600, animation:"pulse 2s ease-in-out infinite" }}>{loadingMsg}</div>
                <div style={{ color:"#94a3b8", fontSize:"12px", marginTop:"6px" }}>This may take 30–60 seconds</div>
              </div>
            )}
            {error&&<div style={{ padding:"13px 16px", background:"#fef2f2", border:"1px solid #fecaca", borderRadius:"10px", color:"#dc2626", fontSize:"13px", textAlign:"center" }}>{error}</div>}
          </div>
        )}

        {/* ── PORTFOLIO ── */}
        {view==="portfolio"&&(
          <div style={{ animation:"fadeUp .4s ease both" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"28px", flexWrap:"wrap", gap:"12px" }}>
              <div>
                <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"26px", fontWeight:900, letterSpacing:"-0.02em", color:"#0f172a", marginBottom:"4px" }}>Property Portfolio</h2>
                <p style={{ color:"#94a3b8", fontSize:"13px" }}>{portfolio.length} properties across {allStates.length} state{allStates.length!==1?"s":""}</p>
              </div>
              <div style={{ display:"flex", gap:"8px", alignItems:"center", flexWrap:"wrap" }}>
                <select value={filterState} onChange={e=>setFilterState(e.target.value)}
                  style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:"8px", padding:"8px 12px", color:"#475569", fontSize:"12px", cursor:"pointer", boxShadow:"0 1px 2px rgba(0,0,0,0.04)" }}>
                  <option value="ALL">All States ({portfolio.length})</option>
                  {allStates.map(st=><option key={st} value={st}>{st} ({stateGroups[st].length})</option>)}
                </select>
                <button onClick={()=>setView("search")}
                  style={{ background:"#4f46e5", border:"none", borderRadius:"8px", padding:"9px 18px", color:"#fff", fontWeight:700, fontSize:"13px", cursor:"pointer", boxShadow:"0 2px 5px rgba(79,70,229,0.25)" }}>
                  + Add Property
                </button>
              </div>
            </div>

            {!portfolio.length?(
              <div style={{ textAlign:"center", padding:"100px 20px", background:"#fff", borderRadius:"16px", border:"1px solid #e8edf2" }}>
                <div style={{ fontSize:"48px", marginBottom:"16px" }}>🏘️</div>
                <div style={{ color:"#1e293b", fontSize:"18px", fontWeight:700, marginBottom:"8px" }}>No properties yet</div>
                <div style={{ color:"#94a3b8", fontSize:"14px", marginBottom:"24px" }}>Start by researching your first manufactured housing community.</div>
                <button onClick={()=>setView("search")} style={{ background:"#4f46e5", border:"none", borderRadius:"9px", padding:"12px 26px", color:"#fff", fontWeight:700, fontSize:"14px", cursor:"pointer" }}>Research Your First Property</button>
              </div>
            ):(
              filteredStates.map(state=>{
                const color = getStateColor(state);
                const props = stateGroups[state];
                return (
                  <div key={state} style={{ marginBottom:"32px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"14px", paddingBottom:"10px", borderBottom:`2px solid ${color}20` }}>
                      <div style={{ width:"30px", height:"30px", background:`${color}12`, border:`1px solid ${color}30`, borderRadius:"7px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:900, color, fontFamily:"'JetBrains Mono',monospace" }}>{state}</div>
                      <div>
                        <div style={{ fontSize:"15px", fontWeight:800, color:"#1e293b" }}>{props[0]?.report?.propertyDetails?.stateFull||state}</div>
                        <div style={{ fontSize:"11px", color:"#94a3b8", fontWeight:600 }}>{props.length} propert{props.length===1?"y":"ies"}</div>
                      </div>
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:"12px" }}>
                      {props.map(p=>{
                        const d=p.report?.propertyDetails;
                        const isSel=p.id===activeId;
                        return (
                          <div key={p.id} className={`prop-card${isSel?" sel":""}`}
                            onClick={()=>{ setActiveId(p.id); setActiveSection("propertyDetails"); setView("report"); }}
                            style={{ background:"#fff", border:"1px solid #e8edf2", borderRadius:"14px", padding:"18px", position:"relative", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
                            <button className="del-btn" onClick={e=>{e.stopPropagation();removeProperty(p.id);}}
                              style={{ position:"absolute", top:"10px", right:"10px", background:"#fef2f2", border:"1px solid #fecaca", borderRadius:"5px", padding:"3px 7px", color:"#dc2626", fontSize:"10px", cursor:"pointer", fontWeight:700 }}>✕</button>
                            <div style={{ display:"flex", gap:"10px", alignItems:"flex-start", marginBottom:"12px" }}>
                              <div style={{ width:"38px", height:"38px", minWidth:"38px", background:`${color}12`, border:`1px solid ${color}25`, borderRadius:"9px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"17px" }}>🏘️</div>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ color:"#0f172a", fontWeight:800, fontSize:"14px", marginBottom:"2px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d?.city||p.searchAddress.split(",")[0]}</div>
                                <div style={{ color:"#94a3b8", fontSize:"11px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d?.address||p.searchAddress}</div>
                              </div>
                            </div>
                            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"7px", marginBottom:"12px" }}>
                              {[["Lots",d?.numberOfLots],["Class",d?.propertyClass],["Occ.",d?.occupancyRate]].map(([l,v])=>(
                                <div key={l} style={{ background:"#f8fafc", borderRadius:"7px", padding:"7px 9px", border:"1px solid #f1f5f9" }}>
                                  <div style={{ color:"#cbd5e1", fontSize:"9px", textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700, marginBottom:"2px" }}>{l}</div>
                                  <div style={{ color:"#475569", fontSize:"12px", fontWeight:700, fontFamily:"'JetBrains Mono',monospace" }}>{v||"—"}</div>
                                </div>
                              ))}
                            </div>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                              <span style={{ color:"#cbd5e1", fontSize:"10px", fontWeight:600 }}>Added {p.addedAt}</span>
                              <span style={{ color:color, fontSize:"12px", fontWeight:700 }}>View Report →</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ── REPORT ── */}
        {view==="report"&&activeReport&&(
          <div style={{ animation:"fadeUp .3s ease both" }}>

            {/* Property switcher */}
            {portfolio.length>1&&(
              <div style={{ display:"flex", gap:"6px", overflowX:"auto", paddingBottom:"6px", marginBottom:"18px" }}>
                {portfolio.map(p=>{
                  const isA=p.id===activeId;
                  const sc=getStateColor(p.report?.propertyDetails?.state||"");
                  return (
                    <button key={p.id} className="switcher-btn"
                      onClick={()=>{ setActiveId(p.id); setActiveSection("propertyDetails"); }}
                      style={{ background:isA?"#eff6ff":"#fff", border:`1px solid ${isA?"#4f46e5":"#e2e8f0"}`, borderRadius:"8px", padding:"6px 14px", color:isA?"#4f46e5":"#64748b", fontSize:"12px", fontWeight:isA?700:600, cursor:"pointer", whiteSpace:"nowrap", boxShadow:isA?"0 0 0 2px #e0e7ff":"none" }}>
                      <span style={{ color:sc, marginRight:"5px", fontSize:"10px", fontWeight:900 }}>{p.report?.propertyDetails?.state}</span>
                      {p.report?.propertyDetails?.city||p.searchAddress.split(",")[0]}
                    </button>
                  );
                })}
                <button onClick={()=>setView("search")}
                  style={{ background:"#fff", border:"1px dashed #c7d2fe", borderRadius:"8px", padding:"6px 14px", color:"#4f46e5", fontSize:"12px", fontWeight:600, cursor:"pointer", whiteSpace:"nowrap" }}>
                  + Add
                </button>
              </div>
            )}

            {/* Report header */}
            <div style={{ background:"#fff", border:"1px solid #e8edf2", borderRadius:"14px", padding:"20px 24px", marginBottom:"18px", boxShadow:"0 1px 4px rgba(0,0,0,0.04)", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"12px" }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"5px" }}>
                  <span style={{ background:`${getStateColor(activeReport.report?.propertyDetails?.state||"")}15`, color:getStateColor(activeReport.report?.propertyDetails?.state||""), border:`1px solid ${getStateColor(activeReport.report?.propertyDetails?.state||"")}30`, borderRadius:"4px", padding:"1px 8px", fontSize:"10px", fontWeight:800, fontFamily:"'JetBrains Mono',monospace" }}>{activeReport.report?.propertyDetails?.state}</span>
                  <span style={{ color:"#94a3b8", fontSize:"11px", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.08em" }}>Research Report</span>
                  <span style={{ color:"#cbd5e1", fontSize:"11px" }}>·</span>
                  <span style={{ color:"#cbd5e1", fontSize:"11px" }}>Added {activeReport.addedAt}</span>
                </div>
                <div style={{ color:"#0f172a", fontSize:"17px", fontWeight:800 }}>{activeReport.report?.propertyDetails?.address||activeReport.searchAddress}</div>
              </div>
              <div style={{ display:"flex", gap:"8px" }}>
                <button onClick={()=>setView("portfolio")}
                  style={{ background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:"7px", padding:"7px 14px", color:"#475569", fontSize:"12px", cursor:"pointer", fontWeight:600 }}>
                  ← Portfolio
                </button>
                <button onClick={()=>removeProperty(activeReport.id)}
                  style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:"7px", padding:"7px 14px", color:"#dc2626", fontSize:"12px", cursor:"pointer", fontWeight:600 }}>
                  Remove
                </button>
              </div>
            </div>

            {/* Analyst note */}
            {activeReport.report?.analystNote&&(
              <div style={{ background:"linear-gradient(135deg,#f5f3ff,#eff6ff)", border:"1px solid #ddd6fe", borderRadius:"12px", padding:"16px 20px", marginBottom:"18px" }}>
                <div style={{ color:"#7c3aed", fontSize:"10px", fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"6px" }}>🔍 Analyst Note</div>
                <p style={{ color:"#4c1d95", fontSize:"13px", lineHeight:1.75, margin:0 }}>{activeReport.report.analystNote}</p>
              </div>
            )}

            {/* Section tabs */}
            <div style={{ background:"#fff", border:"1px solid #e8edf2", borderRadius:"12px", padding:"4px 6px", marginBottom:"18px", display:"flex", gap:"2px", overflowX:"auto", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
              {SECTION_CONFIG.map(s=>(
                <button key={s.key} onClick={()=>setActiveSection(s.key)}
                  className={`sec-tab${activeSection===s.key?" active":""}`}
                  style={{ background:"transparent", border:"none", borderRadius:"8px", padding:"9px 14px", color:"#94a3b8", fontSize:"12px", fontWeight:600, display:"flex", alignItems:"center", gap:"5px", whiteSpace:"nowrap" }}>
                  <span>{s.icon}</span><span>{s.label}</span>
                </button>
              ))}
            </div>

            {/* Section content */}
            {renderSection(activeReport.report, activeSection)}
          </div>
        )}
      </div>
    </div>
  );
}
