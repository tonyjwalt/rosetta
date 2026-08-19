"use strict";var plugin=(()=>{var Yt=Object.defineProperty,Jt=Object.defineProperties;var qt=Object.getOwnPropertyDescriptors;var Je=Object.getOwnPropertySymbols;var Qt=Object.prototype.hasOwnProperty,ei=Object.prototype.propertyIsEnumerable;var qe=(e,t,i)=>t in e?Yt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:i}):e[t]=i,f=(e,t)=>{for(var i in t||(t={}))Qt.call(t,i)&&qe(e,i,t[i]);if(Je)for(var i of Je(t))ei.call(t,i)&&qe(e,i,t[i]);return e},d=(e,t)=>Jt(e,qt(t));var u=(e,t,i)=>new Promise((n,r)=>{var a=s=>{try{l(i.next(s))}catch(g){r(g)}},o=s=>{try{l(i.throw(s))}catch(g){r(g)}},l=s=>s.done?n(s.value):Promise.resolve(s.value).then(a,o);l((i=i.apply(e,t)).next())});function I(e){return e?e==="transparent"||e==="rgba(0, 0, 0, 0)"||e.includes("rgba")&&e.includes(", 0)"):!0}function L(e){if(e.startsWith("#")){let i=e.slice(1),n=parseInt(i.slice(0,2),16)/255,r=parseInt(i.slice(2,4),16)/255,a=parseInt(i.slice(4,6),16)/255;return{r:n,g:r,b:a}}let t=e.match(/\d+/g);return!t||t.length<3?{r:1,g:1,b:1}:{r:parseInt(t[0])/255,g:parseInt(t[1])/255,b:parseInt(t[2])/255}}var ti=new Set;function T(e,t,i,n){if(!ti.has(e))return;let r=`\u{1F50D} [${e}] ${t}`,a=n?` (${n})`:"";console.log(`${r}${a}:`,i)}function Qe(e){let t=parseInt(e)||400,i=[100,200,300,400,500,600,700,800,900],n={100:"Thin",200:"Extra Light",300:"Light",400:"Regular",500:"Medium",600:"Semi Bold",700:"Bold",800:"Extra Bold",900:"Black"};if(n[t])return n[t];let r;if(t<400){let a=i.filter(l=>l<t).sort((l,s)=>s-l),o=i.filter(l=>l>t).sort((l,s)=>l-s);r=a[0]||o[0]||400}else if(t<=500){let a=i.filter(s=>s>=t&&s<=500).sort((s,g)=>s-g),o=i.filter(s=>s<t).sort((s,g)=>g-s),l=i.filter(s=>s>500).sort((s,g)=>s-g);r=a[0]||o[0]||l[0]||400}else{let a=i.filter(l=>l>t).sort((l,s)=>l-s),o=i.filter(l=>l<t).sort((l,s)=>s-l);r=a[0]||o[0]||400}return n[r]||"Regular"}function W(e){let t=e.split(",").map(n=>n.trim().replace(/[\"']/g,"")).filter(n=>n.length>0),i=[];for(let n of t)n==="sans-serif"||n==="system-ui"?i.push("Inter"):n==="serif"||n==="ui-serif"?i.push("Times"):n==="monospace"||n==="ui-monospace"?i.push("Monaco"):n==="cursive"?i.push("Apple Chancery"):n==="fantasy"?i.push("Papyrus"):i.push(n);return i.indexOf("Inter")===-1&&i.push("Inter"),i}function et(e){if(!e||!e.includes("linear-gradient"))return null;let t=it(e,"linear-gradient");if(!t)return null;let i=nt(t);if(i.length<3)return null;let n=ii(i[0]),r=ni(n),a=rt(i.slice(1));return a.length<2?null:{type:"GRADIENT_LINEAR",gradientTransform:r,gradientStops:a}}function tt(e){if(!e||!e.includes("radial-gradient"))return null;let t=it(e,"radial-gradient");if(!t)return null;let i=nt(t);if(i.length<2)return null;let n=i[0]&&(i[0].includes("circle")||i[0].includes("ellipse"))?1:0,r=rt(i.slice(n));return r.length<2?null:{type:"GRADIENT_RADIAL",gradientTransform:[[1,0,0],[0,1,0]],gradientStops:r}}function it(e,t){let i=e.indexOf(`${t}(`);if(i===-1)return null;let n=t.length+1,r=0,a=-1;for(let o=i+n;o<e.length;o++)if(e[o]==="("&&r++,e[o]===")"){if(r===0){a=o;break}r--}return a===-1?null:e.substring(i+n,a)}function nt(e){let t=[],i="",n=0;for(let r=0;r<e.length;r++){let a=e[r];a==="("&&n++,a===")"&&n--,a===","&&n===0?(t.push(i.trim()),i=""):i+=a}return i.trim()&&t.push(i.trim()),t}function ii(e){return e.includes("deg")&&parseFloat(e)||0}function ni(e){let t=(90-e)*Math.PI/180,i=Math.cos(t),n=Math.sin(t);return[[i,-n,.5-.5*i+.5*n],[n,i,.5-.5*n-.5*i]]}function rt(e){let t=[];for(let i of e){let n=i.trim().match(/(rgb\([^)]+\))\s+(\d+)%/);if(n){let[,r,a]=n,o=L(r),l=parseFloat(a)/100;t.push({color:d(f({},o),{a:1}),position:l})}}return t}function x(e){if(e==null)return!1;if(typeof e=="number")return e>0;if(typeof e=="string"){let t=parseFloat(e);return!isNaN(t)&&t>0}return!1}function c(e){if(e==null)return 0;if(typeof e=="number")return e;if(typeof e=="string"){let t=parseFloat(e);return isNaN(t)?0:t}return 0}var N=class{static time(t,i){let n=Date.now(),r=i(),a=Date.now()-n;return this.logMetrics({operation:t,duration:a}),r}static timeAsync(t,i){return u(this,null,function*(){let n=Date.now(),r=yield i(),a=Date.now()-n;return this.logMetrics({operation:t,duration:a}),r})}static logMetrics(t){let{operation:i,duration:n,nodeCount:r,depth:a}=t;n>5e3?console.warn(`\u26A0\uFE0F Slow operation: ${i} took ${n.toFixed(1)}ms`):n>1e3&&console.log(`\u23F1\uFE0F ${i}: ${n.toFixed(1)}ms`),r&&r>500&&console.warn(`\u26A0\uFE0F Large dataset: ${r} nodes`),a&&a>50&&console.warn(`\u26A0\uFE0F Deep nesting: ${a} levels`)}};function P(e,t,i,n){return u(this,null,function*(){try{return yield e()}catch(r){let a=r instanceof Error?r.message:String(r);return console.warn(`[Rosetta ${t.toUpperCase()}] Failed: ${a} (${i})`),n?typeof n=="function"?(n(),null):n:null}})}function te(e,t,i){return u(this,null,function*(){try{return yield e()}catch(n){try{return yield e()}catch(r){let a=r instanceof Error?r.message:String(r);return console.warn(`[Rosetta ${t.toUpperCase()}] Failed after retry: ${a} (${i})`),null}}})}function pe(e){if(!e||e==="none")return[];let t=e.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px(?:\s+([\d.-]+)px)?/);if(!t)return[];let[,i,n,r,a,o]=t,l=L(i),s=1,g=i.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);return g&&(s=parseFloat(g[1])),[{type:"DROP_SHADOW",color:d(f({},l),{a:s}),offset:{x:parseFloat(n),y:parseFloat(r)},radius:parseFloat(a),spread:o?parseFloat(o):0,visible:!0,blendMode:"NORMAL"}]}function at(e){if(!e||e==="none")return[];let t=e.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px/);if(!t)return[];let[,i,n,r,a]=t,o=L(i),l=1,s=i.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);return s&&(l=parseFloat(s[1])),[{type:"DROP_SHADOW",color:d(f({},o),{a:l}),offset:{x:parseFloat(n),y:parseFloat(r)},radius:parseFloat(a),spread:0,visible:!0,blendMode:"NORMAL"}]}function _(e,t="#000000"){return e&&/^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent|[a-zA-Z]+)$/.test(e.trim())?e:t}function me(e){if(e==null)return 1;let t=typeof e=="string"?parseFloat(e):e;return isNaN(t)?1:Math.max(0,Math.min(1,t))}function he(e){return e&&["block","flex","inline","inline-block","grid","none","table","table-row","table-cell","list-item","inline-table","table-caption","table-header-group","table-row-group","table-footer-group"].includes(e)?e:"block"}function ye(e){return e&&["solid","dashed","dotted","double","none","hidden"].includes(e)?e:"solid"}function Se(e){return e&&["left","center","right","justify","start","end"].includes(e)?e:"left"}function be(e){if(!e)return"400";let t=String(e);if(["100","200","300","400","500","600","700","800","900","normal","bold"].includes(t))return t==="normal"?"400":t==="bold"?"700":t;let n=parseInt(t);if(!isNaN(n)){let a=[100,200,300,400,500,600,700,800,900].reduce((o,l)=>Math.abs(l-n)<Math.abs(o-n)?l:o);return String(a)}return"400"}function xe(e){return ri(e)||ot(e)||ai(e)}function ri(e){return e.display==="flex"||e.display==="grid"||e.display==="inline-flex"||e.display==="inline-grid"}function ot(e){return e.position==="absolute"||e.position==="fixed"||e.position==="sticky"}function ai(e){return!!e.transform||typeof e.zIndex=="number"&&e.zIndex>0||e.overflow!==void 0&&e.overflow!=="visible"}function Ce(e){let t=ot(e)?"relative":"static",i=d(f({},e),{x:0,y:0});return{nodeId:"neutral-root-container",display:"block",position:t,isNeutralWrapper:t==="relative",x:e.x||0,y:e.y||0,width:e.width||"auto",height:e.height||"auto",backgroundColor:"transparent",padding:{top:0,right:0,bottom:0,left:0},margin:{top:0,right:0,bottom:0,left:0},borderWidth:0,overflow:e.overflow,clipsContent:e.overflow==="hidden",children:[i]}}var B={IMAGE:"rgb(204, 204, 204)",BACKGROUND_IMAGE:"rgb(230, 230, 230)",SVG:"rgb(243, 243, 255)"},S={DASHED:{DASH_MULTIPLIER:3,GAP_MULTIPLIER:2,MIN_DASH:3,MIN_GAP:2},DOTTED:{DOT_MULTIPLIER:1,GAP_MULTIPLIER:1,MIN_SIZE:1},DOUBLE:{LINE_MULTIPLIER:1,GAP_MULTIPLIER:2,MIN_LINE:1,MIN_GAP:2}},F={TRUNCATION_LENGTH:20,DEFAULT_LINE_HEIGHT:120},v={PT_TO_PX:96/72,PC_TO_PX:16,IN_TO_PX:96,CM_TO_PX:96/2.54,MM_TO_PX:96/25.4},m={DEFAULT_WIDTH:100,DEFAULT_HEIGHT:100,DEFAULT_POSITION:0,DEFAULT_BORDER_RADIUS:0,DEFAULT_GAP:0},E={MIN_DIMENSION:1,MAX_DIMENSION:1e4,MIN_POSITION:-5e4,MAX_POSITION:5e4,MIN_FONT_SIZE:1,MAX_FONT_SIZE:500},$={COLORS:{DEFAULT:"#000000",BACKGROUND:"rgba(0, 0, 0, 0)",BORDER:"#000000"},OPACITY:{MIN:0,MAX:1,DEFAULT:1},DISPLAY_VALUES:["block","flex","inline","inline-block","grid","none"],BORDER_STYLES:["solid","dashed","dotted","double","none","hidden"],TEXT_ALIGN_VALUES:["left","center","right","justify","start","end"],FONT_WEIGHTS:["100","200","300","400","500","600","700","800","900","normal","bold"]};var Ae,oi=typeof process!="undefined"&&((Ae=process.env)===null||Ae===void 0?void 0:Ae.NODE_ENV)==="development",Le=class{constructor(){this.issues=[],this.nodesCreated=0,this.nodesSkipped=0}reportFallback(t,i,n,r,a){this.issues.push({type:"fallback",category:t,message:i,context:a,originalValue:n,fallbackValue:r}),this.log("FALLBACK",`${i}${r?` \u2192 using "${r}"`:""}`,a)}reportWarning(t,i,n){this.issues.push({type:"warning",category:t,message:i,context:n}),this.log("WARNING",i,n)}reportError(t,i,n){this.issues.push({type:"error",category:t,message:i,context:n}),this.log("ERROR",i,n)}reportSkip(t,i,n){this.issues.push({type:"skip",category:t,message:i,context:n}),this.nodesSkipped++,this.log("SKIP",i,n)}incrementNodesCreated(){this.nodesCreated++}log(t,i,n){let r=`[Rosetta ${t}]`,a=n?`${i} (${n})`:i;(oi||t==="FALLBACK"||t==="ERROR")&&console.warn(`${r} ${a}`)}getSummary(){return{nodesCreated:this.nodesCreated,nodesSkipped:this.nodesSkipped,totalIssues:this.issues.length,fallbackCount:this.issues.filter(t=>t.type==="fallback").length}}reset(){this.issues=[],this.nodesCreated=0,this.nodesSkipped=0}getIssues(){return[...this.issues]}getStats(){return{nodesCreated:this.nodesCreated,nodesSkipped:this.nodesSkipped,totalIssues:this.issues.length}}getNodesCreated(){return this.nodesCreated}getErrorCount(){return this.issues.filter(t=>t.type==="error").length}},O=new Le;var ie=0,ne=0;function De(){ie=0,ne=0}function Ne(){ie++}function Ie(){ne++}function Te(){let e=ie+ne;return e===0?null:{total:e,existing:ie,created:ne}}var lt="Rosetta Imports";function Ee(){return u(this,null,function*(){let t=(yield figma.variables.getLocalVariableCollectionsAsync()).find(i=>i.name===lt);return t||figma.variables.createVariableCollection(lt)})}function ct(e,t){return u(this,null,function*(){let i=e.replace(/^--/,""),r=(yield figma.variables.getLocalVariablesAsync("COLOR")).find(l=>l.name===i);if(r)return Ne(),r;let a=yield Ee(),o=figma.variables.createVariable(i,a,"COLOR");return o.setValueForMode(a.defaultModeId,t),Ie(),o})}function ft(e,t){return u(this,null,function*(){let i=e.replace(/^--/,""),r=(yield figma.variables.getLocalVariablesAsync("FLOAT")).find(l=>l.name===i);if(r)return Ne(),r;let a=yield Ee(),o=figma.variables.createVariable(i,a,"FLOAT");return o.setValueForMode(a.defaultModeId,t),Ie(),o})}var st={color:{type:"COLOR",target:"fills"},backgroundColor:{type:"COLOR",target:"fills"},padding:{type:"FLOAT",fields:["paddingTop","paddingRight","paddingBottom","paddingLeft"]},paddingTop:{type:"FLOAT",fields:["paddingTop"]},paddingRight:{type:"FLOAT",fields:["paddingRight"]},paddingBottom:{type:"FLOAT",fields:["paddingBottom"]},paddingLeft:{type:"FLOAT",fields:["paddingLeft"]},gap:{type:"FLOAT",fields:["itemSpacing"]},fontSize:{type:"FLOAT",fields:["fontSize"]},borderRadius:{type:"FLOAT",fields:["topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius"]}},ui=["color","fontSize"],ci=["backgroundColor","padding","paddingTop","paddingRight","paddingBottom","paddingLeft","gap","borderRadius"];function fi(e,t){return u(this,null,function*(){let i=e.fills;if(i===figma.mixed||!i.length)return;let n=i[0];if(n.type!=="SOLID")return;let r=yield ct(t,n.color),a=figma.variables.setBoundVariableForPaint(n,"color",r);e.fills=[a]})}function ut(e,t,i,n){return u(this,null,function*(){let r=yield ft(t,n);for(let a of i)e.setBoundVariable(a,r)})}function re(e,t,i){return u(this,null,function*(){if(!t.cssVariables)return;let n;i==="TEXT"?n=[...ui]:i==="FRAME"?n=[...ci]:n=Object.keys(st);function r(l,s){var z;let g=t.padding||{top:0,right:0,bottom:0,left:0};return(z={paddingTop:g.top||0,paddingRight:g.right||0,paddingBottom:g.bottom||0,paddingLeft:g.left||0,itemSpacing:t.figmaItemSpacing||0,fontSize:t.fontSize||0,topLeftRadius:t.borderRadius||0,topRightRadius:t.borderRadius||0,bottomLeftRadius:t.borderRadius||0,bottomRightRadius:t.borderRadius||0}[s])!=null?z:0}let a=["paddingTop","paddingRight","paddingBottom","paddingLeft"],o=a.some(l=>t.cssVariables[l]);for(let l of n){let s=t.cssVariables[l];if(!s)continue;let g=st[l];if(g){if(g.type==="COLOR")yield fi(e,s);else if(g.type==="FLOAT"&&e.setBoundVariable)if(l==="padding"&&o){let y=a.filter(z=>!t.cssVariables[z]);y.length>0&&(yield ut(e,s,y,r(l,y[0])))}else{let y=r(l,g.fields[0]);yield ut(e,s,g.fields,y)}}}})}var w=new Map,gi=100,di=0,pi=0;function we(){if(w.size>=gi){let e=w.keys().next().value;e&&w.delete(e)}}function mi(e,t,i){let n=`${e}-${t}`;if(w.has(n)){di++;let r=w.get(n);return w.delete(n),w.set(n,r),d(f({},r),{fallbackUsed:e!==i})}return pi++,null}function hi(e,t,i){return u(this,null,function*(){if((yield te(()=>figma.loadFontAsync({family:e,style:t}),"font",`Loading font "${e}" (${t})`))!==null){let r={family:e,style:t},a=`${e}-${t}`;return we(),w.set(a,r),e!==i&&O.reportFallback("font",`Font "${i}" not available`,i,e),d(f({},r),{fallbackUsed:e!==i})}return null})}function yi(e,t){return u(this,null,function*(){if(t==="Regular")return null;if((yield te(()=>figma.loadFontAsync({family:e,style:"Regular"}),"font",`Loading font "${e}" (Regular as fallback)`))!==null){let n={family:e,style:"Regular"};return we(),w.set(`${e}-Regular`,n),O.reportFallback("font",`Font weight "${t}" not available for "${e}"`,t,"Regular"),d(f({},n),{fallbackUsed:!0})}return null})}function Si(e){return u(this,null,function*(){let t={family:"Inter",style:"Regular"};return(yield te(()=>figma.loadFontAsync(t),"font","Loading Inter Regular as final fallback"))!==null?(we(),w.set("Inter-Regular",t)):O.reportError("font","Critical: Even Inter Regular font failed to load"),O.reportFallback("font",`All fonts in chain failed for "${e}"`,e,"Inter"),d(f({},t),{fallbackUsed:!0})})}function bi(e,t="400"){return u(this,null,function*(){return N.timeAsync("validateFontAvailability",()=>u(this,null,function*(){let i=Qe(t),n=W(e),r=n[0];for(let a=0;a<n.length;a++){let o=n[a],l=mi(o,i,r);if(l)return l;let s=yield hi(o,i,r);if(s)return s;if(a===0){let g=yield yi(o,i);if(g)return g}}return yield Si(r)}))})}function ae(e){return u(this,null,function*(){return N.timeAsync("createFigmaNode",()=>u(this,null,function*(){let t=figma.createFrame();t.name=e.name,t.fills=[];let i=e.width!==void 0?c(e.width):100,n=e.height!==void 0?c(e.height):100;if(t.resize(i,n),!I(e.backgroundColor)){let r=L(e.backgroundColor);t.fills=[{type:"SOLID",color:r}]}if(e.backgroundImage){let r=et(e.backgroundImage),a=tt(e.backgroundImage);r?t.fills=[r]:a&&(t.fills=[a])}if(e.backgroundImageSrc){let r={type:"SOLID",color:L(e.backgroundImagePlaceholderColor)};t.fills=[r],t.name=`${t.name} (Image: ${e.backgroundImageSrc})`}if(x(e.borderWidth)){let r=L(e.borderColor||"#000000");if(t.strokes=[{type:"SOLID",color:r}],e.borderTopWidth!==void 0||e.borderRightWidth!==void 0||e.borderBottomWidth!==void 0||e.borderLeftWidth!==void 0){let o=e.borderTopWidth||0,l=e.borderRightWidth||0,s=e.borderBottomWidth||0,g=e.borderLeftWidth||0;o===l&&l===s&&s===g?t.strokeWeight=e.borderWidth:(t.strokeTopWeight=o,t.strokeRightWeight=l,t.strokeBottomWeight=s,t.strokeLeftWeight=g)}else t.strokeWeight=e.borderWidth;e.dashPattern&&(t.dashPattern=e.dashPattern)}return typeof e.borderRadius=="number"&&(t.cornerRadius=e.borderRadius),e.opacity!==void 0&&e.opacity<1&&(t.opacity=e.opacity),e.boxShadow&&(t.effects=pe(e.boxShadow)),e.clipsContent!==void 0&&(t.clipsContent=e.clipsContent),yield re(t,e,"FRAME"),t}))})}function gt(e){return u(this,null,function*(){let t=yield ae(e);return t.name=`Button: ${e.text||e.name||"Button"}`,t})}function dt(e){return u(this,null,function*(){let t=yield ae(e),i=e.tag||"H1";return t.name=`${i}: ${e.text||e.name||"Heading"}`,t})}function pt(e){return u(this,null,function*(){var i;let t=yield ae(e);return t.name=`Paragraph: ${((i=e.text)==null?void 0:i.substring(0,30))||e.name||"Text"}${e.text&&e.text.length>30?"...":""}`,t})}function oe(e){return u(this,null,function*(){return yield ae(e)})}function mt(e){return u(this,null,function*(){let t=figma.createRectangle();t.name=e.name,t.resize(e.width,e.height);let i={type:"SOLID",color:L(e.imagePlaceholderColor)};if(t.fills=[i],typeof e.borderRadius=="number"&&(t.cornerRadius=e.borderRadius),e.opacity!==void 0&&e.opacity<1&&(t.opacity=e.opacity),x(e.borderWidth)){let n=L(e.borderColor||"#000000");t.strokes=[{type:"SOLID",color:n}],t.strokeWeight=e.borderWidth,e.dashPattern&&(t.dashPattern=e.dashPattern)}return e.boxShadow&&(t.effects=pe(e.boxShadow)),t})}function ht(e){return u(this,null,function*(){let t=figma.createFrame();t.name=e.name,t.resize(e.width,e.height);let i=L(e.backgroundColor);return t.fills=[{type:"SOLID",color:i}],typeof e.borderRadius=="number"&&(t.cornerRadius=e.borderRadius),e.opacity!==void 0&&e.opacity<1&&(t.opacity=e.opacity),t.name=`${t.name} (SVG)`,t})}function le(e,t){if(t.figmaLayoutMode&&t.figmaLayoutMode!=="NONE")if(t.figmaLayoutMode==="GRID"){if(e.layoutMode="GRID",t.figmaPrimaryAxisSizingMode&&(e.primaryAxisSizingMode=t.figmaPrimaryAxisSizingMode),t.figmaCounterAxisSizingMode&&(e.counterAxisSizingMode=t.figmaCounterAxisSizingMode),typeof t.figmaGridColumnGap=="number"&&(e.gridColumnGap=t.figmaGridColumnGap),typeof t.figmaGridRowGap=="number"&&(e.gridRowGap=t.figmaGridRowGap),t.figmaGridMinWidth&&t.children){let n=t.children.length,r=[];for(let a=0;a<n;a++)r.push({type:"FLEX",value:1});e.gridColumnSizes=r}}else e.layoutMode=t.figmaLayoutMode,t.figmaPrimaryAxisSizingMode&&(e.primaryAxisSizingMode=t.figmaPrimaryAxisSizingMode),t.figmaCounterAxisSizingMode&&(e.counterAxisSizingMode=t.figmaCounterAxisSizingMode),typeof t.figmaItemSpacing=="number"&&(e.itemSpacing=t.figmaItemSpacing),t.figmaLayoutWrap==="WRAP"&&(e.layoutWrap="WRAP",typeof t.figmaCounterAxisSpacing=="number"&&(e.counterAxisSpacing=t.figmaCounterAxisSpacing));t.primaryAxisAlignItems&&(e.primaryAxisAlignItems=t.primaryAxisAlignItems),t.counterAxisAlignItems&&(e.counterAxisAlignItems=t.counterAxisAlignItems);let i=t.padding||{top:0,right:0,bottom:0,left:0};return(i.top||i.right||i.bottom||i.left)&&(e.paddingTop=i.top,e.paddingRight=i.right,e.paddingBottom=i.bottom,e.paddingLeft=i.left),e}function se(e,t){return u(this,null,function*(){if(!t.text)return e;let i=yield P(()=>u(this,null,function*(){let n=figma.createText(),r=t.fontFamily||"Inter",a=t.fontWeight||"400",o=yield bi(r,a);return n.fontName={family:o.family,style:o.style},n.characters=t.text||"",n}),"figma-api",`Creating text node: "${t.text.substring(0,30)}..."`);return i?(yield P(()=>u(this,null,function*(){i.fontSize=t.fontSize,t.letterSpacing!==void 0&&(i.letterSpacing={value:t.letterSpacing,unit:"PIXELS"}),t.lineHeightFigma&&(i.lineHeight=t.lineHeightFigma);let n=L(t.color);i.fills=[{type:"SOLID",color:n}],yield re(i,t,"TEXT"),t.textAlignFigma&&(i.textAlignHorizontal=t.textAlignFigma),i.textAlignVertical="CENTER";let r=t.figmaLayoutSizingHorizontal==="FILL"||t.figmaLayoutGrow&&t.figmaLayoutGrow>0;i.textAutoResize=r?"HEIGHT":"WIDTH_AND_HEIGHT",t.textDecorationFigma&&(i.textDecoration=t.textDecorationFigma),t.textShadow&&(i.effects=at(t.textShadow))}),"figma-api","Applying text properties"),e.appendChild(i),e.layoutMode!=="NONE"&&(t.figmaLayoutSizingHorizontal==="FILL"||t.figmaLayoutGrow&&t.figmaLayoutGrow>0)&&(i.layoutSizingHorizontal="FILL"),e):(O.reportSkip("figma-api",`Failed to create text node for: "${t.text}"`),e)})}function ue(e,t){if(e.type!=="FRAME")return e;let i=e,n=i.parent;return n&&n.type==="FRAME"&&n.layoutMode!=="NONE"&&(T(t.nodeId||"unknown","apply-external-layout-before",{currentWidth:i.width,currentHeight:i.height,verticalSizing:t.figmaLayoutSizingVertical,horizontalSizing:t.figmaLayoutSizingHorizontal}),t.figmaLayoutSizingVertical&&(i.layoutSizingVertical=t.figmaLayoutSizingVertical,T(t.nodeId||"unknown","apply-vertical-sizing",{sizing:t.figmaLayoutSizingVertical,heightAfter:i.height})),t.figmaLayoutSizingHorizontal&&(i.layoutSizingHorizontal=t.figmaLayoutSizingHorizontal,T(t.nodeId||"unknown","apply-horizontal-sizing",{sizing:t.figmaLayoutSizingHorizontal,widthAfter:i.width})),t.figmaLayoutAlign&&(i.layoutAlign=t.figmaLayoutAlign),t.figmaLayoutGrow&&(i.layoutGrow=t.figmaLayoutGrow),T(t.nodeId||"unknown","apply-external-layout-after",{finalWidth:i.width,finalHeight:i.height})),t.figmaGridMinWidth&&(i.minWidth=t.figmaGridMinWidth),t.figmaMinWidth&&(i.minWidth=t.figmaMinWidth),i}var xi=typeof process!="undefined"&&!1,Re=class{constructor(){this.issues=[];this.nodesCreated=0;this.nodesSkipped=0}reportFallback(t,i,n,r,a){this.issues.push({type:"fallback",category:t,message:i,context:a,originalValue:n,fallbackValue:r}),this.log("FALLBACK",`${i}${r?` \u2192 using "${r}"`:""}`,a)}reportWarning(t,i,n){this.issues.push({type:"warning",category:t,message:i,context:n}),this.log("WARNING",i,n)}reportError(t,i,n){this.issues.push({type:"error",category:t,message:i,context:n}),this.log("ERROR",i,n)}reportSkip(t,i,n){this.issues.push({type:"skip",category:t,message:i,context:n}),this.nodesSkipped++,this.log("SKIP",i,n)}incrementNodesCreated(){this.nodesCreated++}log(t,i,n){let r=`[Rosetta ${t}]`,a=n?`${i} (${n})`:i;(xi||t==="FALLBACK"||t==="ERROR")&&console.warn(`${r} ${a}`)}getSummary(){return{nodesCreated:this.nodesCreated,nodesSkipped:this.nodesSkipped,totalIssues:this.issues.length,fallbackCount:this.issues.filter(t=>t.type==="fallback").length}}reset(){this.issues=[],this.nodesCreated=0,this.nodesSkipped=0}getIssues(){return[...this.issues]}getStats(){return{nodesCreated:this.nodesCreated,nodesSkipped:this.nodesSkipped,totalIssues:this.issues.length}}getNodesCreated(){return this.nodesCreated}getErrorCount(){return this.issues.filter(t=>t.type==="error").length}},p=new Re;function ze(e){let t=f({},e);return t.color&&(t.color=_(t.color,$.COLORS.DEFAULT)),t.backgroundColor&&(t.backgroundColor=_(t.backgroundColor,$.COLORS.BACKGROUND)),t.borderColor&&(t.borderColor=_(t.borderColor,$.COLORS.BORDER)),t.opacity!==void 0&&(t.opacity=me(t.opacity)),t.display&&(t.display=he(t.display)),t.borderStyle&&(t.borderStyle=ye(t.borderStyle)),t.textAlign&&(t.textAlign=Se(t.textAlign)),t.fontWeight&&(t.fontWeight=be(t.fontWeight)),Ci(t),t.children&&(t.children=t.children.map(i=>ze(i))),t}function Oe(e){let t=f({},e);return typeof t.width=="number"&&(t.width<0||t.width>E.MAX_DIMENSION)&&(p.reportFallback("validation",`Width ${t.width} out of bounds`,t.width,m.DEFAULT_WIDTH),t.width=m.DEFAULT_WIDTH),typeof t.height=="number"&&(t.height<0||t.height>E.MAX_DIMENSION)&&(p.reportFallback("validation",`Height ${t.height} out of bounds`,t.height,m.DEFAULT_HEIGHT),t.height=m.DEFAULT_HEIGHT),Ai(t),Li(t),t.children&&(t.children=t.children.map(i=>Oe(i))),t}function Fe(e,t=new Set,i=[]){if(t.has(e)){let r=[...i,yt(e)].join(" -> ");throw new Error(`Circular reference detected: ${r}`)}t.add(e);let n=[...i,yt(e)];if(e.children)for(let r of e.children)Fe(r,t,n);t.delete(e)}function Ci(e){typeof e.width=="number"&&e.width<0&&(p.reportFallback("validation",`Negative width ${e.width}`,e.width,m.DEFAULT_WIDTH),e.width=m.DEFAULT_WIDTH),typeof e.height=="number"&&e.height<0&&(p.reportFallback("validation",`Negative height ${e.height}`,e.height,m.DEFAULT_HEIGHT),e.height=m.DEFAULT_HEIGHT),typeof e.borderWidth=="number"&&e.borderWidth<0&&(p.reportFallback("validation",`Negative border width ${e.borderWidth}`,e.borderWidth,0),e.borderWidth=0),typeof e.borderRadius=="number"&&e.borderRadius<0&&(p.reportFallback("validation",`Negative border radius ${e.borderRadius}`,e.borderRadius,0),e.borderRadius=0)}function Ai(e){typeof e.x=="number"&&(e.x<E.MIN_POSITION||e.x>E.MAX_POSITION)&&(p.reportFallback("validation",`X position ${e.x} out of bounds`,e.x,m.DEFAULT_POSITION),e.x=m.DEFAULT_POSITION),typeof e.y=="number"&&(e.y<E.MIN_POSITION||e.y>E.MAX_POSITION)&&(p.reportFallback("validation",`Y position ${e.y} out of bounds`,e.y,m.DEFAULT_POSITION),e.y=m.DEFAULT_POSITION)}function Li(e){typeof e.fontSize=="number"&&(e.fontSize<E.MIN_FONT_SIZE||e.fontSize>E.MAX_FONT_SIZE)&&(p.reportFallback("validation",`Font size ${e.fontSize} out of bounds`,e.fontSize,16),e.fontSize=16)}function yt(e){return e.name?`"${e.name}"`:e.text?`Text("${e.text.substring(0,20)}...")`:e.tag?e.tag:"Unknown"}function ve(e,t=1920,i=1080,n=16,r,a){let o=f({},e),l={viewportWidth:t,viewportHeight:i,baseFontSize:n,elementFontSize:e.fontSize,parentWidth:r,parentHeight:a};return Ri(o,l),zi(o,l),Oi(o,l),Fi(o,l),vi(o,l),Mi(o,l),Gi(o),Pi(o),o.display==="grid"&&ki(o),o}function h(e,t,i){if(e==null||typeof e=="number")return e;let{numValue:n,unit:r}=Di(e);return n===null?0:!r||r==="px"?n:Ni(n,r,t,i)}function Di(e){let t=String(e).trim();if(!t)return{numValue:null,unit:""};let i=t.match(/^([+-]?\d*\.?\d+)(.*)$/);return i?{numValue:parseFloat(i[1]),unit:i[2].trim().toLowerCase()}:{numValue:null,unit:""}}function Ni(e,t,i,n){switch(t){case"%":return Ii(e,i,n);case"em":return Ti(e,i.elementFontSize,i);case"rem":return e*i.baseFontSize;case"vw":case"vh":case"vmin":case"vmax":return Ei(e,t,i);case"pt":case"pc":case"in":case"cm":case"mm":return wi(e,t);default:return e}}function Ii(e,t,i){return i==="width"&&t.parentWidth!==void 0?e/100*t.parentWidth:i==="height"&&t.parentHeight!==void 0?e/100*t.parentHeight:e/100*t.viewportWidth}function Ti(e,t,i){let n=typeof t=="string"?h(t,i):t||i.baseFontSize;return e*n}function Ei(e,t,i){switch(t){case"vw":return e/100*i.viewportWidth;case"vh":return e/100*i.viewportHeight;case"vmin":return e/100*Math.min(i.viewportWidth,i.viewportHeight);case"vmax":return e/100*Math.max(i.viewportWidth,i.viewportHeight);default:return e}}function wi(e,t){switch(t){case"pt":return e*v.PT_TO_PX;case"pc":return e*v.PC_TO_PX;case"in":return e*v.IN_TO_PX;case"cm":return e*v.CM_TO_PX;case"mm":return e*v.MM_TO_PX;default:return e}}function Ri(e,t){e.width=h(e.width,t,"width"),e.height=h(e.height,t,"height"),e.x=h(e.x,t,"width"),e.y=h(e.y,t,"height")}function zi(e,t){e.fontSize&&(e.fontSize=h(e.fontSize,t)),e.letterSpacing&&(e.letterSpacing=h(e.letterSpacing,t))}function Oi(e,t){e.borderWidth&&(e.borderWidth=h(e.borderWidth,t)),e.borderRadius&&(e.borderRadius=h(e.borderRadius,t))}function Fi(e,t){e.padding&&(e.padding=St(e.padding,t)),e.margin&&(e.margin=St(e.margin,t)),e.top!==void 0&&(e.top=h(e.top,t,"height")),e.right!==void 0&&(e.right=h(e.right,t,"width")),e.bottom!==void 0&&(e.bottom=h(e.bottom,t,"height")),e.left!==void 0&&(e.left=h(e.left,t,"width"))}function vi(e,t){e.gap&&(e.gap=h(e.gap,t)),e.gridGap&&(e.gridGap=h(e.gridGap,t)),e.gridColumnGap&&(e.gridColumnGap=h(e.gridColumnGap,t)),e.gridRowGap&&(e.gridRowGap=h(e.gridRowGap,t))}function Mi(e,t){if(e.children){let i=d(f({},t),{parentWidth:c(e.width),parentHeight:c(e.height)});e.children=e.children.map(n=>ve(n,t.viewportWidth,t.viewportHeight,t.baseFontSize,i.parentWidth,i.parentHeight))}}function St(e,t){return{top:c(h(e.top,t)),right:c(h(e.right,t)),bottom:c(h(e.bottom,t)),left:c(h(e.left,t))}}function Gi(e){e.width!==void 0&&e.width!==null&&(e.width=c(e.width)),e.height!==void 0&&e.height!==null&&(e.height=c(e.height)),e.x!==void 0&&e.x!==null&&(e.x=c(e.x)),e.y!==void 0&&e.y!==null&&(e.y=c(e.y)),e.fontSize!==void 0&&e.fontSize!==null&&(e.fontSize=c(e.fontSize)),e.letterSpacing!==void 0&&e.letterSpacing!==null&&(e.letterSpacing=c(e.letterSpacing)),e.borderWidth!==void 0&&e.borderWidth!==null&&(e.borderWidth=c(e.borderWidth)),e.borderRadius!==void 0&&e.borderRadius!==null&&(e.borderRadius=c(e.borderRadius)),e.gap!==void 0&&e.gap!==null&&(e.gap=c(e.gap)),e.gridGap!==void 0&&e.gridGap!==null&&(e.gridGap=c(e.gridGap)),e.gridColumnGap!==void 0&&e.gridColumnGap!==null&&(e.gridColumnGap=c(e.gridColumnGap)),e.gridRowGap!==void 0&&e.gridRowGap!==null&&(e.gridRowGap=c(e.gridRowGap)),e.top!==void 0&&e.top!==null&&(e.top=c(e.top)),e.right!==void 0&&e.right!==null&&(e.right=c(e.right)),e.bottom!==void 0&&e.bottom!==null&&(e.bottom=c(e.bottom)),e.left!==void 0&&e.left!==null&&(e.left=c(e.left))}function Pi(e){(e.width===void 0||e.width===null)&&(e.width=m.DEFAULT_WIDTH),(e.height===void 0||e.height===null)&&(e.height=m.DEFAULT_HEIGHT),(e.x===void 0||e.x===null)&&(e.x=m.DEFAULT_POSITION),(e.y===void 0||e.y===null)&&(e.y=m.DEFAULT_POSITION),(e.borderRadius===void 0||e.borderRadius===null)&&(e.borderRadius=m.DEFAULT_BORDER_RADIUS),e.display==="flex"&&(e.gap=c(e.gap)||m.DEFAULT_GAP)}function ki(e){e.figmaGridColumnGap=c(e.gridColumnGap)||c(e.gap)||c(e.gridGap)||0,e.figmaGridRowGap=c(e.gridRowGap)||c(e.gap)||c(e.gridGap)||0}var k={root:{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"FIXED",getSizing:e=>({figmaLayoutSizingVertical:void 0,figmaLayoutSizingHorizontal:void 0,figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},block:{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"inline-block":{layoutMode:"HORIZONTAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",layoutWrap:"WRAP",getSizing:e=>({figmaLayoutSizingHorizontal:"HUG",figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},flex:{layoutMode:"HORIZONTAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>{let t=e.flexGrow&&e.flexGrow>0,i=e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1;return{figmaLayoutSizingVertical:t?void 0:"HUG",figmaLayoutSizingHorizontal:i?"FILL":"HUG",figmaLayoutAlign:t?"STRETCH":void 0,figmaLayoutGrow:t?1:void 0}}},inline:{layoutMode:"HORIZONTAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",layoutWrap:"WRAP",getSizing:e=>{let t=e.parentDisplay==="block"&&e.parentChildCount===1,i=e.text&&e.text.length>40&&e.parentDisplay==="block";return{figmaLayoutSizingHorizontal:t||i?"FILL":"HUG",figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0}}},grid:{layoutMode:"GRID",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingVertical:"HUG",figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutAlign:"STRETCH",figmaLayoutGrow:void 0})},table:{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-cell":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"FIXED",getSizing:e=>({figmaLayoutSizingHorizontal:"FIXED",figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-row":{layoutMode:"HORIZONTAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",counterAxisAlignItems:"MAX",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["table","table-header-group","table-row-group","table-footer-group"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"list-item":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"inline-table":{layoutMode:"HORIZONTAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",layoutWrap:"WRAP",getSizing:e=>({figmaLayoutSizingHorizontal:"HUG",figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-caption":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-header-group":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-footer-group":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},"table-row-group":{layoutMode:"VERTICAL",primaryAxisSizingMode:"AUTO",counterAxisSizingMode:"AUTO",getSizing:e=>({figmaLayoutSizingHorizontal:e.parentDisplay&&["block","flex","inline-block","inline"].indexOf(e.parentDisplay)!==-1?"FILL":void 0,figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})},default:{layoutMode:"NONE",primaryAxisSizingMode:"FIXED",counterAxisSizingMode:"FIXED",getSizing:e=>({figmaLayoutSizingVertical:void 0,figmaLayoutSizingHorizontal:void 0,figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})}};function Hi(e,t){let i=f({},e);return t.widthCSS&&t.widthCSS!=="auto"&&(t.widthCSS==="fit-content"||t.widthCSS==="max-content"||t.widthCSS==="min-content"?i.figmaLayoutSizingHorizontal="HUG":t.widthCSS==="100%"?i.figmaLayoutSizingHorizontal="FILL":i.figmaLayoutSizingHorizontal=void 0),t.heightCSS&&t.heightCSS!=="auto"&&(t.heightCSS==="fit-content"||t.heightCSS==="max-content"||t.heightCSS==="min-content"?i.figmaLayoutSizingVertical="HUG":t.heightCSS==="100%"?i.figmaLayoutSizingVertical="FILL":i.figmaLayoutSizingVertical=void 0),i}function Vi(e,t,i){if(e&&!k[e]){let n=i?` (element: ${i})`:"";console.warn(`Unsupported display type: ${e}${n}`)}if(!t){if(e&&k[e]){let n=k[e];return d(f({},n),{getSizing:r=>({figmaLayoutSizingVertical:void 0,figmaLayoutSizingHorizontal:void 0,figmaLayoutAlign:void 0,figmaLayoutGrow:void 0})})}return k.root}return k[e]||k.default}function Ui(e,t){let i=f({},e);if(t.parentDisplay==="flex"){let n=t.parentFlexDirection||"row",r=t.flexGrow&&t.flexGrow>0,a=t.parentAlignItems||"stretch",o=a==="stretch"||a==="normal",l=typeof t.minWidth=="number"?t.minWidth:null,s=typeof t.width=="number"?t.width:null,g=l!==null&&s!==null&&l===s,y=t.flexBasis&&typeof t.flexBasis=="string"&&t.flexBasis.endsWith("px")?parseFloat(t.flexBasis):null;if(n==="column")i.figmaLayoutSizingVertical=r?"FILL":"HUG",i.figmaLayoutSizingHorizontal=o?"FILL":"HUG",i.figmaLayoutAlign=a==="stretch"?"STRETCH":void 0,i.figmaLayoutGrow=r?1:void 0;else{if(r&&g)i.figmaLayoutSizingHorizontal="FIXED",i.figmaLayoutGrow=void 0;else if(r)i.figmaLayoutSizingHorizontal="FILL",i.figmaLayoutGrow=1;else if(!r&&s&&t.widthCSS==="auto"&&t.display!=="inline"&&t.display!=="inline-block"){let z=t.parentJustifyContent&&["center","flex-end","space-between","space-around","space-evenly"].includes(t.parentJustifyContent);t.siblingHasFlexGrow||z?i.figmaLayoutSizingHorizontal="HUG":i.figmaLayoutSizingHorizontal="FILL",i.figmaLayoutGrow=void 0}else i.figmaLayoutSizingHorizontal="HUG",i.figmaLayoutGrow=void 0;r&&y&&y>0&&i.figmaLayoutSizingHorizontal==="FILL"&&(t.figmaMinWidth=y),i.figmaLayoutSizingVertical=a==="stretch"?void 0:"HUG",i.figmaLayoutAlign=a==="stretch"?"STRETCH":void 0}}return t.parentDisplay==="grid"&&(i.figmaLayoutSizingVertical="HUG",i.figmaLayoutSizingHorizontal="FILL",i.figmaLayoutAlign="STRETCH",i.figmaLayoutGrow=t.figmaGridLayoutGrow||1),i}function ce(e){let t=Vi(e.display||"block",e.parentDisplay,e.nodeId),i=t.getSizing(e),n=t.layoutMode,r=t.layoutWrap;e.display==="flex"&&(n=(e.flexDirection||"row")==="column"?"VERTICAL":"HORIZONTAL",e.flexWrap==="wrap"&&(r="WRAP"));let a=typeof e.gap=="number"?e.gap:0,o=r==="WRAP"?a:0,l=Ui(i,e),s=Hi(l,e),g=t.primaryAxisSizingMode,y=t.counterAxisSizingMode;return n==="VERTICAL"?(s.figmaLayoutSizingVertical===void 0&&(g="FIXED"),s.figmaLayoutSizingHorizontal===void 0&&(y="FIXED")):n==="HORIZONTAL"&&(s.figmaLayoutSizingHorizontal===void 0&&(g="FIXED"),s.figmaLayoutSizingVertical===void 0&&(y="FIXED")),f({layoutMode:n,primaryAxisSizingMode:g,counterAxisSizingMode:y,layoutWrap:r,counterAxisAlignItems:t.counterAxisAlignItems,itemSpacing:a,counterAxisSpacing:o},s)}var xt=0;function Ct(){xt=0}function H(e){let t=f({},e);if(t.display==="flex"||t.display==="grid")return t.children&&(t.children=t.children.map(i=>H(i))),t;if(t.children&&t.children.length>0){let i=t.children.map(a=>a.display||"block"),n=["inline","inline-block"];i.every(a=>n.indexOf(a)!==-1)?(t.figmaLayoutMode="HORIZONTAL",t.children=t.children.map(a=>H(a))):t.children=Wi(t.children)}return t}function Wi(e){let t=[],i=["inline","inline-block"],n=[];for(let r of e)i.indexOf(r.display||"block")!==-1?n.push(H(r)):(n.length>=2?t.push(bt(n)):n.length===1&&t.push(n[0]),n=[],t.push(H(r)));return n.length>=2?t.push(bt(n)):n.length===1&&t.push(n[0]),t}function bt(e){let t=`inline-wrapper-${++xt}`,i=e[0],n=e[e.length-1],r=0,a=0;e.forEach(l=>{var s,g;(s=l.margin)!=null&&s.top&&(r=Math.max(r,typeof l.margin.top=="number"?l.margin.top:0)),(g=l.margin)!=null&&g.bottom&&(a=Math.max(a,typeof l.margin.bottom=="number"?l.margin.bottom:0))});let o={top:r,right:0,bottom:a,left:0};return e.forEach(l=>{l.margin&&(l.margin=d(f({},l.margin),{top:0,bottom:0}))}),{nodeId:t,tag:"DIV_INLINE_WRAPPER",name:"Inline Wrapper",display:"block",width:0,height:0,backgroundColor:"rgba(0, 0, 0, 0)",figmaLayoutMode:"HORIZONTAL",figmaLayoutWrap:"WRAP",figmaLayoutSizingHorizontal:"HUG",figmaLayoutSizingVertical:"HUG",margin:o,children:e}}function Me(e){let t=f({},e);return t.display==="flex"&&t.float&&delete t.float,t.position==="relative"&&!Lt(t)&&!t.isNeutralWrapper&&(t.position="static"),t.children&&(t.children=t.children.map(i=>Me(i))),t}function Ge(e){let t=f({},e),i=t.position||"static";return t.isPositioned=i!=="static",t.positioningContext=i,t.isPositioned&&Ki(t),t.position==="relative"&&!Lt(t)&&!t.isNeutralWrapper&&(t.position="static",t.isPositioned=!1),t.children&&(t.children=t.children.map(n=>Ge(n))),t}function Pe(e){let t=f({},e);return t.overflow==="visible"?(t.clipsContent=!1,delete t.overflow):(t.overflow==="hidden"||t.overflow==="scroll"||t.overflow==="auto")&&(t.clipsContent=!0,delete t.overflow),t.children&&(t.children=t.children.map(i=>Pe(i))),t}function fe(e){if(e.display=Zi(e),_i(e),e.tag==="BUTTON"&&(e.primaryAxisAlignItems="CENTER",e.counterAxisAlignItems="CENTER"),(e.display==="block"||e.display==="inline-block")&&e.textAlign==="center"&&(e.counterAxisAlignItems="CENTER"),e.display==="flex"&&Bi(e),e.display==="grid"&&$i(e),(e.gridColumn||e.gridRow||e.gridArea)&&Xi(e),!e.primaryAxisAlignItems&&!e.counterAxisAlignItems){let n=Yi(e.display||"block",e.parentDisplay);n.primaryAxisAlignItems&&(e.primaryAxisAlignItems=n.primaryAxisAlignItems),n.counterAxisAlignItems&&(e.counterAxisAlignItems=n.counterAxisAlignItems)}let t=ce(e),i={layoutMode:"figmaLayoutMode",primaryAxisSizingMode:"figmaPrimaryAxisSizingMode",counterAxisSizingMode:"figmaCounterAxisSizingMode",layoutWrap:"figmaLayoutWrap",itemSpacing:"figmaItemSpacing",counterAxisSpacing:"figmaCounterAxisSpacing",figmaLayoutSizingVertical:"figmaLayoutSizingVertical",figmaLayoutSizingHorizontal:"figmaLayoutSizingHorizontal",figmaLayoutAlign:"figmaLayoutAlign",figmaLayoutGrow:"figmaLayoutGrow"};for(let n in i){let r=i[n],a=t[n];e[r]=a}t.counterAxisAlignItems&&!e.counterAxisAlignItems&&(e.counterAxisAlignItems=t.counterAxisAlignItems),e.display==="flex"&&e.margin&&(e.flexContainerWithMargin=!0),At(e)}function At(e){for(let t in e)e[t]===void 0&&delete e[t];e.children&&e.children.forEach(t=>At(t))}function _i(e){switch(e.display){case"list-item":let t=e.tag==="ol"?"1. ":"\u2022 ";e.text=t+(e.text||"");break;case"table-caption":e.textAlign="center";break}}function Bi(e){e.justifyContent&&(e.gap&&typeof e.gap=="number"&&e.gap>0&&e.justifyContent==="space-between"?e.primaryAxisAlignItems="MIN":e.primaryAxisAlignItems=Ji(e.justifyContent)),e.alignItems&&(e.counterAxisAlignItems=qi(e.alignItems))}function $i(e){if(e.gridTemplateColumns){let t=e.gridTemplateColumns.match(/minmax\((\d+)px/);t&&(e.figmaGridMinWidth=parseInt(t[1]),e.figmaGridLayoutGrow=1),e.gridTemplateColumns.includes("repeat(auto-fit")&&(e.figmaGridAutoFit=!0)}}function Xi(e){(e.gridColumn||e.gridRow||e.gridArea)&&(e.isGridItem=!0)}function ji(e){switch(e==null?void 0:e.toLowerCase()){case"div":case"p":case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":case"section":case"article":return"block";case"span":case"a":case"strong":case"em":case"code":return"inline";case"button":case"input":case"img":return"inline-block";default:return"block"}}function Zi(e){let t=ji(e.tag||""),i=e.display;return e.display?e.tag==="BUTTON"&&e.display==="block"?t:e.display:t}function Lt(e){return!!(e.top||e.right||e.bottom||e.left)}function Ki(e){e.top!==void 0&&(e.cssTop=c(e.top)),e.right!==void 0&&(e.cssRight=c(e.right)),e.bottom!==void 0&&(e.cssBottom=c(e.bottom)),e.left!==void 0&&(e.cssLeft=c(e.left))}function Yi(e,t){return e==="flex"?{primaryAxisAlignItems:"MIN",counterAxisAlignItems:"MIN"}:{}}function Ji(e){switch(e){case"flex-start":case"start":return"MIN";case"flex-end":case"end":return"MAX";case"center":return"CENTER";case"space-between":return"SPACE_BETWEEN";default:return"MIN"}}function qi(e){switch(e){case"flex-start":case"start":return"MIN";case"flex-end":case"end":return"MAX";case"center":return"CENTER";case"stretch":return"CENTER";default:return"MIN"}}function He(e){if(!e.children)return e;let t=[...e.children];for(let n=0;n<t.length-1;n++){let r=t[n],a=t[n+1];if(r.margin&&a.margin){let o=c(r.margin.bottom||0),l=c(a.margin.top||0);if(o>0&&l>0){let s=Math.max(o,l);r.margin=f({},r.margin),a.margin=f({},a.margin),o>=l?(r.margin.bottom=s,a.margin.top=0):(r.margin.bottom=0,a.margin.top=s)}}}if(t.length>0&&e.margin&&rn(e)){let n=t[0];if(n.margin){let a=c(e.margin.top||0),o=c(n.margin.top||0);if(a>0&&o>0){let l=Math.max(a,o);e.margin=f({},e.margin),n.margin=f({},n.margin),a>=o?(e.margin.top=l,n.margin.top=0):(e.margin.top=0,n.margin.top=l)}}let r=t[t.length-1];if(r.margin){let a=c(e.margin.bottom||0),o=c(r.margin.bottom||0);if(a>0&&o>0){let l=Math.max(a,o);e.margin=f({},e.margin),r.margin=f({},r.margin),a>=o?(e.margin.bottom=l,r.margin.bottom=0):(e.margin.bottom=0,r.margin.bottom=l)}}}let i=t.map(n=>He(n));return d(f({},e),{children:i})}function M(e){if(!e.children||e.children.length<2)return e.children&&(e.children=e.children.map(n=>M(n))),e;if(e.display==="grid")return d(f({},e),{children:e.children.map(n=>M(n))});let t=[],i=0;for(;i<e.children.length;){let n=e.children[i];if(ke(n)){let r=[n],a=i+1;for(;a<e.children.length&&Qi(n,e.children[a]);)r.push(e.children[a]),a++;if(r.length>1){let o=en(r);t.push(M(o))}else t.push(M(n));i=a}else t.push(M(n)),i++}return d(f({},e),{children:t})}function Ve(e){let t=f({},e);if(t.pseudoElements&&t.pseudoElements.length>0){let i=[];t.pseudoElements.filter(a=>a.type==="PSEUDO_BEFORE").forEach(a=>{i.push(Dt(a))}),t.children&&i.push(...t.children),t.pseudoElements.filter(a=>a.type==="PSEUDO_AFTER").forEach(a=>{i.push(Dt(a))}),t.children=i,delete t.pseudoElements}return t.children&&(t.children=t.children.map(i=>Ve(i))),t}function Ue(e){let t=f({},e);if(t.imageData&&(t.tag="IMAGE_RECTANGLE",t.imageSrc=t.imageData.src,t.imageAlt=t.imageData.alt,t.imagePlaceholderColor=B.IMAGE,delete t.imageData),t.backgroundImage&&t.backgroundImage.includes("url(")){let i=t.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);i&&(t.backgroundImageSrc=i[1],t.backgroundImagePlaceholderColor=B.BACKGROUND_IMAGE,(!t.tag||t.tag==="DIV")&&(t.tag="BACKGROUND_IMAGE"))}return t.tag==="SVG"&&I(t.backgroundColor||"")&&(t.backgroundColor=B.SVG,t.figmaPlaceholder=!0),t.children&&(t.children=t.children.map(i=>Ue(i))),t}function ge(e){let t=f({},e),i=e.margin;if(i&&(i.top||i.right||i.bottom||i.left)){let r=d(f({},t),{x:0,y:0});delete r.margin,r.children&&(r.children=r.children.map(l=>ge(l)));let a={tag:`${e.tag||"DIV"}_WRAPPER`,x:e.x,y:e.y,width:e.width,height:e.height,backgroundColor:"rgba(0, 0, 0, 0)",display:"block",padding:i,parentDisplay:e.parentDisplay,widthCSS:e.widthCSS,heightCSS:e.heightCSS,flexGrow:e.flexGrow,flexShrink:e.flexShrink,children:[r]};e.display==="inline-block"?a.display="inline-block":(e.display==="flex"||e.display==="grid"||e.display==="table"||e.display==="list-item")&&(a.display="block"),e.textAlign&&(a.textAlign=e.textAlign),a.clipsContent=e.clipsContent,fe(a);let o=ce(a);return a.figmaLayoutMode=o.layoutMode,a.figmaPrimaryAxisSizingMode=o.primaryAxisSizingMode,a.figmaCounterAxisSizingMode=o.counterAxisSizingMode,a.figmaLayoutWrap=o.layoutWrap,a.figmaItemSpacing=o.itemSpacing,a.figmaCounterAxisSpacing=o.counterAxisSpacing,a.figmaLayoutSizingVertical=r.figmaLayoutSizingVertical||o.figmaLayoutSizingVertical,a.figmaLayoutSizingHorizontal=r.figmaLayoutSizingHorizontal||o.figmaLayoutSizingHorizontal,a.figmaLayoutAlign=r.figmaLayoutAlign||o.figmaLayoutAlign,a.figmaLayoutGrow=r.figmaLayoutGrow||o.figmaLayoutGrow,a}return t.children&&(t.children=t.children.map(r=>ge(r))),t}function We(e){let t=f({},e);return t.name||(t.name=It(t)),t.children&&(t.children=t.children.map(i=>We(i))),t}function It(e){var t;if(e.text){let i=e.text.trim();return i.length>F.TRUNCATION_LENGTH?i.substring(0,F.TRUNCATION_LENGTH)+"...":i||"Text"}if(e.display==="flex")return`${e.flexDirection==="column"?"Column":"Row"} Container`;if(e.display==="grid")return"Grid Container";if(e.tag==="BUTTON")return"Button";if(e.tag==="IMAGE_RECTANGLE"){let i=e.imageAlt||"Image";return e.imageSrc?`${i} (${e.imageSrc})`:i}return e.tag==="SVG"?"SVG Element":(t=e.tag)!=null&&t.includes("_WRAPPER")?"Wrapper":e.isGridItem?"Grid Item":e.backgroundColor&&!I(e.backgroundColor)?"Background":x(e.borderWidth)?"Border Box":e.tag||"Container"}function de(e,t=!1){if(t)return e.children&&(e.children=e.children.map(i=>de(i,!1))),e;if(e.children&&(e.children=e.children.map(i=>de(i,!1))),tn(e)){let i=e.children[0];return d(f({},i),{x:c(i.x)+c(e.x),y:c(i.y)+c(e.y),parentDisplay:e.parentDisplay})}return e}function ke(e){return!!(e.text&&e.text.trim())}function Qi(e,t){var r,a;if(!ke(e)||!ke(t)||(r=e.children)!=null&&r.length||(a=t.children)!=null&&a.length||e.isPositioned||t.isPositioned)return!1;let i=["color","fontSize","fontFamily","fontStyle","fontWeight","textAlign","lineHeight","letterSpacing","textDecoration","textTransform"];for(let o of i)if(e[o]!==t[o])return!1;let n=["backgroundColor","borderWidth","borderColor","borderStyle","borderRadius","opacity","boxShadow","textShadow"];for(let o of n)if(e[o]!==t[o])return!1;return!(e.display!==t.display||e.position!==t.position||e.zIndex!==t.zIndex||e.x!==t.x||e.y!==t.y||e.width!==t.width||e.height!==t.height||!Nt(e.padding,t.padding)||!Nt(e.margin,t.margin))}function en(e){let t=e[0],i=e.map(n=>n.text||"").join("");return d(f({},t),{text:i,name:It(d(f({},t),{text:i}))})}function Dt(e){let t=d(f({},e),{text:e.content==='\\"'?'"':e.content,display:e.display||"inline",position:e.position||"static",isPositioned:e.position==="absolute",positioningContext:e.position||"static",widthCSS:e.widthCSS||"auto",heightCSS:e.heightCSS||"auto",borderRadius:e.borderRadius||0,x:0,y:0});return e.top!==void 0&&(t.top=e.top,t.cssTop=c(e.top)),e.left!==void 0&&(t.left=e.left,t.cssLeft=c(e.left)),e.right!==void 0&&(t.right=e.right,t.cssRight=c(e.right)),e.bottom!==void 0&&(t.bottom=e.bottom,t.cssBottom=c(e.bottom)),t}function tn(e){var t;return!(!e.children||e.children.length!==1||e.parentDisplay==="flex"||e.display==="flex"||e.display==="table"||e.display==="table-row"||e.display==="table-cell"||e.display==="table-header-group"||e.display==="table-row-group"||e.display==="table-footer-group"||e.position==="absolute"||e.position==="relative"||nn(e)||(t=e.tag)!=null&&t.includes("_WRAPPER")||e.text)}function nn(e){return!!(e.backgroundColor&&!I(e.backgroundColor))||x(e.borderWidth)||!!e.boxShadow||!!(e.opacity&&e.opacity<1)||x(e.borderRadius)||!!(e.padding&&(e.padding.top||e.padding.right||e.padding.bottom||e.padding.left))||!!e.imageSrc||!!e.backgroundImageSrc||!!e.svgContent}function Nt(e,t){return!e&&!t?!0:!e||!t?!1:e.top===t.top&&e.right===t.right&&e.bottom===t.bottom&&e.left===t.left}function rn(e){return!(e.padding&&(c(e.padding.top)>0||c(e.padding.bottom)>0)||x(e.borderWidth)||e.display==="flex"||e.display==="grid"||e.position==="absolute"||e.position==="relative"||e.position==="fixed")}function _e(e){if(e.children&&(e=d(f({},e),{children:e.children.map(i=>_e(i))})),!e.children||e.figmaLayoutMode!=="VERTICAL")return e;let t=e.children.map(i=>{if(!an(i))return i;let n=on(i.alignSelf);return ln(i,n)});return d(f({},e),{children:t})}function an(e){let t=e.alignSelf;return!(!t||t==="auto"||t==="stretch")}function on(e){switch(e){case"flex-end":case"end":return"MAX";case"center":return"CENTER";default:return"MIN"}}function ln(e,t){let i=d(f({},e),{alignSelf:void 0,figmaLayoutSizingHorizontal:"FIXED",figmaLayoutAlign:void 0,figmaLayoutGrow:void 0,widthCSS:`${c(e.width)}px`});return delete i.figmaLayoutAlign,delete i.figmaLayoutGrow,{nodeId:e.nodeId?`${e.nodeId}-align-wrapper`:void 0,tag:"DIV",display:"flex",flexDirection:"column",figmaLayoutMode:"VERTICAL",figmaLayoutSizingHorizontal:"FILL",figmaLayoutSizingVertical:"HUG",figmaLayoutAlign:"STRETCH",counterAxisAlignItems:t,backgroundColor:"rgba(0, 0, 0, 0)",width:e.width,height:e.height,padding:{top:0,right:0,bottom:0,left:0},parentDisplay:e.parentDisplay,parentFlexDirection:e.parentFlexDirection,parentAlignItems:e.parentAlignItems,children:[i]}}function Tt(e){if(e.fontFamily&&(e.fontFallbackChain=W(e.fontFamily)),e.text&&mn(e.text)&&(e.fontFamily="Noto Sans Symbols 2",e.fontFallbackChain=["Noto Sans Symbols 2","Noto Sans","Inter"]),e.textAlign&&(e.textAlignFigma=fn(e.textAlign)),e.textDecoration){let t=gn(e.textDecoration);t&&(e.textDecorationFigma=t)}if(e.lineHeight&&e.lineHeight!=="normal"){let t=typeof e.fontSize=="number"?e.fontSize:16;e.lineHeightFigma=cn(e.lineHeight,t)}}function Et(e){if(e.borderStyle&&x(e.borderWidth)){let t=dn(e.borderStyle,e.borderWidth);t&&(e.dashPattern=t)}e.borderColor&&sn(e)&&(e.borderColor=un(e))}function sn(e){let t=e.borderTopWidth||0,i=e.borderRightWidth||0,n=e.borderBottomWidth||0,r=e.borderLeftWidth||0;return!(t===i&&i===n&&n===r)}function un(e){let t=e.borderColor||"#000000",i=t.match(/rgb\([^)]+\)/g);if(!i||i.length<3)return t;let n=[e.borderTopWidth||0,e.borderRightWidth||0,e.borderBottomWidth||0,e.borderLeftWidth||0],r=n.indexOf(Math.max(...n));return i[Math.min(r,i.length-1)]||t}function cn(e,t){if(typeof e=="number")return{value:e*100,unit:"PERCENT"};let i=String(e).trim();if(i.includes("px"))return{value:parseFloat(i),unit:"PIXELS"};if(i.includes("%"))return{value:parseFloat(i),unit:"PERCENT"};if(i.includes("em"))return{value:parseFloat(i)*t,unit:"PIXELS"};let n=parseFloat(i);return isNaN(n)?{value:F.DEFAULT_LINE_HEIGHT,unit:"PERCENT"}:{value:n*100,unit:"PERCENT"}}function fn(e){switch(e.toLowerCase()){case"left":case"start":return"LEFT";case"center":return"CENTER";case"right":case"end":return"RIGHT";default:return"LEFT"}}function gn(e){let t=e.toLowerCase();if(t.includes("underline"))return"UNDERLINE";if(t.includes("line-through"))return"STRIKETHROUGH"}function dn(e,t){switch(e.toLowerCase()){case"dashed":return[Math.max(S.DASHED.DASH_MULTIPLIER*t,S.DASHED.MIN_DASH),Math.max(S.DASHED.GAP_MULTIPLIER*t,S.DASHED.MIN_GAP)];case"dotted":return[Math.max(S.DOTTED.DOT_MULTIPLIER*t,S.DOTTED.MIN_SIZE),Math.max(S.DOTTED.GAP_MULTIPLIER*t,S.DOTTED.MIN_SIZE)];case"double":return[Math.max(S.DOUBLE.LINE_MULTIPLIER*t,S.DOUBLE.MIN_LINE),Math.max(S.DOUBLE.LINE_MULTIPLIER*t,S.DOUBLE.MIN_LINE),Math.max(S.DOUBLE.LINE_MULTIPLIER*t,S.DOUBLE.MIN_LINE),Math.max(S.DOUBLE.GAP_MULTIPLIER*t,S.DOUBLE.MIN_GAP)];default:return}}var pn=/[\u2190-\u21FF\u2500-\u257F\u25A0-\u25FF\u2600-\u26FF\u2700-\u27BF]/;function mn(e){let t=e.trim();return t.length===0||t.length>3?!1:pn.test(t)}function X(e){return N.time("preprocessData",()=>{console.log("Starting preprocessing..."),Ct();let t=Mt(e),i=Gt(e);hn(e);let n=yn(e);return n=Sn(n),n=bn(n),n=xn(n),n=Cn(n),N.logMetrics({operation:"preprocessData-complete",duration:0,nodeCount:t,depth:i}),console.log("Preprocessing complete"),n})}function hn(e){Fe(e)}function yn(e){return N.time("ensureNeutralRoot",()=>xe(e)?(console.log("Adding neutral root wrapper for:",e.display||e.position||"complex styling"),Ce(e)):e)}function Sn(e){let t=Rt(e,void 0,void 0,void 0),i=zt(t);return i===null?t=An():t=i,t=Ve(t),t}function bn(e){let t=Ot(e);return t=ze(t),t=ve(t),t=Oe(t),t=Me(t),t=H(t),t=Ge(t),t=Pe(t),t}function xn(e){let t=He(e);return t=M(t),t=Ue(t),t=ge(t),t=_e(t),t=We(t),t=de(t,!0),t}function Cn(e){let t=Ft(e);return Nn(t),t}function Rt(e,t,i,n){let r=d(f({},e),{parentDisplay:t});if(t==="flex"&&n&&(r.parentFlexDirection=n.flexDirection,r.parentAlignItems=n.alignItems,r.parentJustifyContent=n.justifyContent),t==="grid"&&i&&(i.minWidth&&(r.figmaGridMinWidth=i.minWidth),i.layoutGrow&&(r.figmaGridLayoutGrow=i.layoutGrow)),e.children){let a=e.display==="grid"?{minWidth:e.figmaGridMinWidth||300,layoutGrow:1}:void 0,o=e.display==="flex"?{flexDirection:e.flexDirection||"row",alignItems:e.alignItems||"stretch",justifyContent:e.justifyContent||"flex-start"}:void 0,l=e.display==="flex"&&e.children.some(s=>s.flexGrow&&s.flexGrow>0);r.children=e.children.map(s=>{let g=Rt(s,e.display||"block",a,o);return g.parentChildCount=e.children.length,l&&!(s.flexGrow&&s.flexGrow>0)&&(g.siblingHasFlexGrow=!0),g})}return r}function zt(e){if(e.display==="none"||Ln(e)||e.width===0&&e.height===0&&!wt(e))return null;if(e.children){let i=e.children.map(n=>zt(n)).filter(n=>n!==null);e=d(f({},e),{children:i})}return e.width===0&&e.height===0&&I(e.backgroundColor||"")&&(!e.borderWidth||e.borderWidth===0)&&(!e.children||e.children.length===0)&&!e.text&&!wt(e)?null:e}function An(){return{tag:"DIV",width:100,height:100,display:"block",fontFamily:"Inter",fontWeight:"400",fontSize:16,textAlign:"center",color:"#000000",backgroundColor:"rgba(0, 0, 0, 0)",x:0,y:0,name:"Empty Container"}}function Ot(e){let t=f({},e);return t.display||(t.display="block"),t.display==="flex"&&!t.flexDirection&&(t.flexDirection="row"),t.padding||(t.padding={top:0,right:0,bottom:0,left:0}),t.fontFamily||(t.fontFamily="Inter"),t.fontWeight||(t.fontWeight="400"),t.fontSize||(t.fontSize=16),t.textAlign||(t.textAlign="center"),t.color||(t.color="#000000"),t.backgroundColor||(t.backgroundColor="rgba(0, 0, 0, 0)"),Et(t),fe(t),Tt(t),t.children&&(t.children=t.children.map((i,n)=>Ot(i))),t}function Ft(e){let t=f({},e);return t.padding&&Dn(t.padding)&&delete t.padding,t.borderWidth===0&&(delete t.borderWidth,delete t.borderColor,delete t.borderStyle),t.opacity===1&&delete t.opacity,t.letterSpacing===0&&delete t.letterSpacing,t.lineHeight==="normal"&&delete t.lineHeight,t.textDecoration==="none"&&delete t.textDecoration,t.textTransform==="none"&&delete t.textTransform,t.zIndex===0&&(!t.position||t.position==="static")&&delete t.zIndex,t.display!=="flex"&&t.parentDisplay!=="flex"&&(t.flexGrow===0&&delete t.flexGrow,t.flexShrink===1&&delete t.flexShrink),t.children&&(t.children=t.children.map(i=>Ft(i))),t}function wt(e){return e.display==="flex"||e.position==="absolute"||e.position==="relative"||e.position==="fixed"||!!(e.margin&&(e.margin.top||e.margin.right||e.margin.bottom||e.margin.left))||!!(e.padding&&(e.padding.top||e.padding.right||e.padding.bottom||e.padding.left))||x(e.gap)||!!(e.flexGrow&&e.flexGrow>0)||!!(e.flexShrink&&e.flexShrink!==1)||!!(e.zIndex&&e.zIndex!==0)}function Ln(e){if(e.display!=="grid"||e.height!==0)return!1;let t=e.gridTemplateRows;return t?t.includes("0fr"):!1}function Dn(e){return e.top===0&&e.right===0&&e.bottom===0&&e.left===0}function Nn(e){vt(e)}function vt(e){e.nodeId&&T(e.nodeId,"preprocessor-output",{width:e.width,height:e.height,display:e.display,figmaLayoutSizingVertical:e.figmaLayoutSizingVertical,figmaLayoutSizingHorizontal:e.figmaLayoutSizingHorizontal}),e.children&&e.children.forEach(t=>vt(t))}function Mt(e,t=new Set){if(t.has(e))return 0;t.add(e);let i=1;return e.children&&(i+=e.children.reduce((n,r)=>n+Mt(r,t),0)),t.delete(e),i}function Gt(e,t=0,i=new Set){if(i.has(e)||!e.children||e.children.length===0)return t;i.add(e);let n=Math.max(...e.children.map(r=>Gt(r,t+1,i)));return i.delete(e),n}var j=class{constructor(t,i){this.parent=t;this.children=i;this.type=b.Z_INDEX_ORDERING;this.priority=C.Z_INDEX_ORDERING;this.id=A(this.type)}execute(){let t=this.children.filter(n=>n.nodeData.positioningContext==="absolute"||n.nodeData.positioningContext==="fixed");if(t.length<2)return;let i=[...t].sort((n,r)=>{var a,o;return((a=n.nodeData.zIndex)!=null?a:0)-((o=r.nodeData.zIndex)!=null?o:0)});for(let n of i)this.parent.appendChild(n.figmaNode)}canExecute(){let t=this.children.filter(r=>r.nodeData.positioningContext==="absolute"||r.nodeData.positioningContext==="fixed");if(t.length<2)return!1;let i=t.map(r=>{var a;return(a=r.nodeData.zIndex)!=null?a:0}),n=i[0];return i.some(r=>r!==n)}getDescription(){return"Reorder absolutely positioned children by z-index in parent frame"}};var Z=class{constructor(t,i){this.figmaNode=t;this.nodeData=i;this.type=b.COMPONENT_INSTANCE;this.priority=C.COMPONENT_INSTANCE;this.dependencies=[];this.id=A(this.type)}canExecute(){try{return!!this.figmaNode&&!this.figmaNode.removed}catch(t){return!1}}execute(){return u(this,null,function*(){let t=Number(this.nodeData.width)||0,i=Number(this.nodeData.height)||0,n=Number(this.nodeData.x)||0,r=Number(this.nodeData.y)||0;t>0&&i>0&&this.figmaNode.resize(t,i),this.figmaNode.x=n,this.figmaNode.y=r})}getDescription(){var t;return`Apply component instance sizing to ${((t=this.nodeData.reactComponent)==null?void 0:t.displayName)||this.nodeData.name||"unnamed component"}`}};var K=class{constructor(t,i){this.figmaNode=t;this.nodeData=i;this.type=b.POSITIONING;this.priority=C.POSITIONING;this.dependencies=[b.SIZING_CONSTRAINTS,b.GRID_ROW_SIZING,b.FLEX_SIZING];this.id=A(this.type)}canExecute(){return!!(this.nodeData.isPositioned&&this.nodeData.positioningContext==="absolute")}execute(){return u(this,null,function*(){let t=this.figmaNode.parent;if(!t||!("layoutMode"in t))return;t.layoutMode==="NONE"&&(t.layoutMode="VERTICAL"),this.figmaNode.layoutPositioning="ABSOLUTE";let i=this.applyCSSPositioning(t);this.applyAbsolutePositioningSizing(i)})}getDescription(){return`Apply absolute positioning to ${this.nodeData.name||this.nodeData.text||"unnamed node"}`}applyCSSPositioning(t){let i="MIN",n="MIN";if(this.nodeData.cssTop!==void 0&&this.nodeData.cssBottom!==void 0){this.figmaNode.y=this.nodeData.cssTop;let r=t.height||0;this.figmaNode.resize(this.figmaNode.width,r-this.nodeData.cssTop-this.nodeData.cssBottom),n="STRETCH"}else if(this.nodeData.cssTop!==void 0)this.figmaNode.y=this.nodeData.cssTop,n="MIN";else if(this.nodeData.cssBottom!==void 0){let r=t.height||0;this.figmaNode.y=r-this.figmaNode.height-this.nodeData.cssBottom,n="MAX"}if(this.nodeData.cssLeft!==void 0&&this.nodeData.cssRight!==void 0){this.figmaNode.x=this.nodeData.cssLeft;let r=t.width||0;this.figmaNode.resize(r-this.nodeData.cssLeft-this.nodeData.cssRight,this.figmaNode.height),i="STRETCH"}else if(this.nodeData.cssLeft!==void 0)this.figmaNode.x=this.nodeData.cssLeft,i="MIN";else if(this.nodeData.cssRight!==void 0){let r=t.width||0;this.figmaNode.x=r-this.figmaNode.width-this.nodeData.cssRight,i="MAX"}return this.figmaNode.constraints={horizontal:i,vertical:n},{horizontal:i,vertical:n}}applyAbsolutePositioningSizing(t){let i=n=>!n||n==="auto"||n==="fit-content"||n==="max-content"||n==="min-content";this.figmaNode.layoutSizingHorizontal=i(this.nodeData.widthCSS)?"HUG":"FIXED",this.figmaNode.layoutSizingVertical=i(this.nodeData.heightCSS)?"HUG":"FIXED"}};var Y=class{constructor(t,i){this.figmaNode=t;this.nodeData=i;this.type=b.GRID_ROW_SIZING;this.priority=C.GRID_ROW_SIZING;this.dependencies=[b.SIZING_CONSTRAINTS];this.id=A(this.type)}canExecute(){return!!(this.nodeData.figmaGridAutoFit&&this.nodeData.children&&this.figmaNode.layoutMode==="GRID")}execute(){return u(this,null,function*(){var a,o;let t=((a=this.nodeData.children)==null?void 0:a.length)||0,i=((o=this.figmaNode.gridColumnSizes)==null?void 0:o.length)||t,n=Math.ceil(t/i);this.figmaNode.gridRowCount=n;let r=[];for(let l=0;l<n;l++)r.push({type:"HUG",value:0});this.figmaNode.gridRowSizes=r})}getDescription(){var r,a;let t=((r=this.nodeData.children)==null?void 0:r.length)||0,i=((a=this.figmaNode.gridColumnSizes)==null?void 0:a.length)||t,n=Math.ceil(t/i);return`Fix grid row sizing for ${this.nodeData.name||"unnamed grid"} (${t} children \u2192 ${n} rows)`}};var J=class{constructor(t,i){this.figmaNode=t;this.nodeData=i;this.type=b.FLEX_SIZING;this.priority=C.FLEX_SIZING;this.dependencies=[b.SIZING_CONSTRAINTS];this.id=A(this.type)}canExecute(){return this.nodeData.figmaLayoutSizingHorizontal==="HUG"||this.nodeData.figmaLayoutSizingHorizontal==="FIXED"?!1:this.nodeData.display==="flex"&&(this.nodeData.widthCSS==="auto"||!this.nodeData.widthCSS)||this.nodeData.display==="grid"}execute(){return u(this,null,function*(){this.nodeData.display==="flex"&&(this.nodeData.widthCSS==="auto"||!this.nodeData.widthCSS)&&(this.figmaNode.layoutMode==="HORIZONTAL"||this.figmaNode.layoutMode==="VERTICAL")&&(yield P(()=>{this.figmaNode.layoutSizingHorizontal="FILL"},"layout",`Setting flex container sizing for ${this.nodeData.name||"unnamed node"}`).catch(()=>{this.figmaNode.layoutAlign="STRETCH"})),this.nodeData.display==="grid"&&this.figmaNode.layoutMode==="GRID"&&(yield P(()=>{this.figmaNode.layoutSizingHorizontal="FILL"},"layout",`Setting grid container sizing for ${this.nodeData.name||"unnamed node"}`).catch(()=>{this.figmaNode.layoutAlign="STRETCH"}))})}getDescription(){return`Fix ${this.nodeData.display==="flex"?"flex":"grid"} container sizing for ${this.nodeData.name||"unnamed container"}`}};var q=class{constructor(t,i,n){this.figmaNode=t;this.nodeData=i;this.parentData=n;this.type=b.SIZING_CONSTRAINTS;this.priority=C.SIZING_CONSTRAINTS;this.dependencies=[];this.id=A(this.type)}canExecute(){return!1}execute(){this.parentData&&(this.parentData.figmaLayoutMode==="VERTICAL"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO"&&(this.nodeData.figmaLayoutSizingVertical==="FILL"||this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0)&&(this.nodeData.figmaLayoutSizingVertical="HUG",this.figmaNode.layoutSizingVertical="HUG",this.nodeData.figmaLayoutGrow&&(delete this.nodeData.figmaLayoutGrow,delete this.nodeData.figmaLayoutAlign,"layoutGrow"in this.figmaNode&&(this.figmaNode.layoutGrow=0),"layoutAlign"in this.figmaNode&&(this.figmaNode.layoutAlign="INHERIT"))),this.parentData.figmaLayoutMode==="HORIZONTAL"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO"&&(this.nodeData.figmaLayoutSizingHorizontal==="FILL"||this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0)&&(this.nodeData.figmaLayoutSizingHorizontal="HUG",this.figmaNode.layoutSizingHorizontal="HUG",this.nodeData.figmaLayoutGrow&&(delete this.nodeData.figmaLayoutGrow,delete this.nodeData.figmaLayoutAlign,"layoutGrow"in this.figmaNode&&(this.figmaNode.layoutGrow=0),"layoutAlign"in this.figmaNode&&(this.figmaNode.layoutAlign="INHERIT"))),this.parentData.figmaLayoutMode==="GRID"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO"&&(this.nodeData.figmaLayoutSizingVertical==="FILL"||this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0)&&(this.nodeData.figmaLayoutSizingVertical="HUG",this.figmaNode.layoutSizingVertical="HUG",this.nodeData.figmaLayoutGrow&&(delete this.nodeData.figmaLayoutGrow,delete this.nodeData.figmaLayoutAlign,"layoutGrow"in this.figmaNode&&(this.figmaNode.layoutGrow=0),"layoutAlign"in this.figmaNode&&(this.figmaNode.layoutAlign="INHERIT"))))}getDescription(){return`Validate sizing constraints for ${this.nodeData.name||this.nodeData.text||"unnamed node"}`}shouldConvertFillToHug(){if(!this.parentData||this.nodeData.clipsContent||this.nodeData.overflow==="scroll"||this.nodeData.flexWrap==="wrap"||this.parentData.figmaLayoutWrap==="WRAP")return!1;if(this.parentData.display==="flex"&&this.nodeData.flexGrow&&this.nodeData.flexGrow>0)return this.parentLacksSpaceForChild();let t=this.parentData.figmaLayoutMode==="VERTICAL"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO"||this.parentData.figmaLayoutMode==="HORIZONTAL"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO"||this.parentData.figmaLayoutMode==="GRID"&&this.parentData.figmaPrimaryAxisSizingMode==="AUTO",i=this.parentData.figmaLayoutMode==="VERTICAL"&&(this.nodeData.figmaLayoutSizingVertical==="FILL"||!!(this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0))||this.parentData.figmaLayoutMode==="HORIZONTAL"&&(this.nodeData.figmaLayoutSizingHorizontal==="FILL"||!!(this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0))||this.parentData.figmaLayoutMode==="GRID"&&(this.nodeData.figmaLayoutSizingVertical==="FILL"||!!(this.nodeData.figmaLayoutGrow&&this.nodeData.figmaLayoutGrow>0));return t&&i}parentLacksSpaceForChild(){var Ye;if(!this.parentData)return!1;let t=this.nodeData.fontSize?this.nodeData.fontSize*1.2:20,i=this.nodeData.padding?this.nodeData.padding.top+this.nodeData.padding.bottom:0,n=t+i,r=this.parentData.height||0,a=this.parentData.padding?this.parentData.padding.top+this.parentData.padding.bottom:0,o=r-a,s=(((Ye=this.parentData.children)==null?void 0:Ye.filter(ee=>ee.flexGrow&&ee.flexGrow>0))||[]).reduce((ee,Kt)=>ee+(Kt.flexGrow||0),0),g=this.nodeData.flexGrow||0;return(s>0?o*g/s:o)<n}};var V=class{constructor(){this.commands=[];this.executionCount=0;this.executedTypes=new Set}enqueue(t){this.commands.push(t)}executeAll(){return u(this,null,function*(){let t=this.resolveDependencies();for(let i of t)try{if(i.canExecute&&!i.canExecute())continue;this.debugCommandExecution(i),yield i.execute(),this.executionCount++,this.executedTypes.add(i.type)}catch(n){console.error(`Command execution failed: ${i.id}`,n),console.error(`Command description: ${i.getDescription()}`)}})}debugCommandExecution(t){let i=t.getDescription().match(/node-\d+/)||t.id.match(/node-\d+/);if(i){let n=i[0];T(n,"command-execution",{commandType:t.type,commandId:t.id,description:t.getDescription()})}}resolveDependencies(){let t=[...this.commands].sort((o,l)=>o.priority-l.priority);if(!t.some(o=>{var l;return(l=o.dependencies)==null?void 0:l.length}))return t;let i=[],n=new Set,r=new Map;for(let o of t)r.has(o.type)||r.set(o.type,[]),r.get(o.type).push(o);let a=o=>{if(n.has(o))throw new Error(`Circular dependency detected involving ${o}`);let l=r.get(o)||[];if(l.length===0||i.some(g=>g.type===o))return;n.add(o);let s=l[0].dependencies||[];for(let g of s)a(g);i.push(...l),n.delete(o)};for(let o of r.keys())a(o);return i}size(){return this.commands.length}getStats(){return{total:this.commands.length,executed:this.executionCount,pending:this.commands.length-this.executionCount}}clear(){this.commands=[],this.executionCount=0,this.executedTypes.clear()}hasExecuted(t){return this.executedTypes.has(t)}getCommands(){return[...this.commands]}},b={Z_INDEX_ORDERING:"Z_INDEX_ORDERING",COMPONENT_INSTANCE:"COMPONENT_INSTANCE",SIZING_CONSTRAINTS:"SIZING_CONSTRAINTS",GRID_ROW_SIZING:"GRID_ROW_SIZING",FLEX_SIZING:"FLEX_SIZING",POSITIONING:"POSITIONING"},C={Z_INDEX_ORDERING:2,COMPONENT_INSTANCE:5,SIZING_CONSTRAINTS:10,GRID_ROW_SIZING:20,FLEX_SIZING:30,POSITIONING:40},In=0;function A(e){return`${e}-${++In}`}var Pt=new Set;function Be(){Pt.clear(),console.log("\u{1F3AF} Debug targets cleared")}function $e(e,t,i,n){if(!Pt.has(e))return;let r=`\u{1F50D} [${e}] ${t}`,a=n?` (${n})`:"";console.log(`${r}${a}:`,i)}function D(e){if(e==null)return 0;if(typeof e=="number")return e;if(typeof e=="string"){let t=parseFloat(e);return isNaN(t)?0:t}return 0}function R(e,t,i,n){return u(this,null,function*(){try{return yield e()}catch(r){let a=r instanceof Error?r.message:String(r);return console.warn(`[Rosetta ${t.toUpperCase()}] Failed: ${a} (${i})`),n?typeof n=="function"?(n(),null):n:null}})}var G=new V;function U(e,t=!1){return u(this,null,function*(){let i=Date.now();if(Be(),G.clear(),t)return Gn(e,i);let{normalizedData:n,mainFrame:r}=yield Tn(e);return r?(yield En(r,n),yield wn(r,i)):Wt(!1,i)})}function Tn(e){return u(this,null,function*(){p.reset(),De();let t=X(e),i=yield Rn(t);return{normalizedData:t,mainFrame:i}})}function En(e,t){return u(this,null,function*(){yield Ht(t,e)})}function wn(e,t){return u(this,null,function*(){var i;return yield R(()=>G.executeAll(),"layout","Executing post-processing commands"),(i=figma.viewport)!=null&&i.scrollAndZoomIntoView&&figma.viewport.scrollAndZoomIntoView([e]),Wt(!0,t,e.id)})}function Rn(e){return u(this,null,function*(){let t=yield R(()=>{let i=figma.createFrame();return i.name="Imported Component",i.resize(D(e.width)||400,D(e.height)||300),i.fills=[],figma.currentPage.appendChild(i),i},"figma-api","Creating main container frame");return t&&p.incrementNodesCreated(),t})}function Ht(e,t,i){return u(this,null,function*(){let n=`${e.tag||"Unknown"} "${e.name||e.text||"Unnamed"}"`;e.nodeId&&$e(e.nodeId,"core-processor-input",{width:e.width,height:e.height,figmaLayoutSizingVertical:e.figmaLayoutSizingVertical,figmaLayoutSizingHorizontal:e.figmaLayoutSizingHorizontal});let r=yield On(e,t,n);return r?(p.incrementNodesCreated(),vn(r,e,i),r.type==="FRAME"&&(yield zn(r,e)),r):(p.reportSkip("figma-api",`Failed to create node: ${n}`),null)})}function zn(e,t){return u(this,null,function*(){if(!t.children)return;let i=[];for(let n of t.children){let r=yield Ht(n,e,t);r&&i.push({figmaNode:r,nodeData:n})}if(i.length>1){let n=new j(e,i);n.canExecute()&&G.enqueue(n)}})}function On(e,t,i){return u(this,null,function*(){return yield R(()=>u(this,null,function*(){let n=yield Fn(e);if(n.type==="FRAME"){let r=le(n,e),a=yield se(r,e);return t.appendChild(a),ue(a,e)}else return t.appendChild(n),n}),"figma-api",`Creating node: ${i}`)})}function Fn(e){return u(this,null,function*(){return e.tag==="IMAGE_RECTANGLE"?yield mt(e):e.tag==="SVG_ELEMENT"?yield ht(e):e.tag==="BUTTON"?yield gt(e):e.tag&&["H1","H2","H3","H4","H5","H6"].includes(e.tag)?yield dt(e):e.tag==="P"?yield pt(e):yield oe(e)})}function vn(e,t,i){if(e.type!=="FRAME")return;let n=e;i&&Mn(t,i)&&G.enqueue(new q(n,t,i)),t.isPositioned&&t.positioningContext==="absolute"&&G.enqueue(new K(n,t)),t.figmaGridAutoFit&&t.children&&G.enqueue(new Y(n,t)),(t.display==="flex"&&(t.widthCSS==="auto"||!t.widthCSS)||t.display==="grid")&&G.enqueue(new J(n,t))}function Mn(e,t){if(e.clipsContent||e.overflow==="scroll"||e.flexWrap==="wrap"||t.figmaLayoutWrap==="WRAP")return!1;let i=t.figmaLayoutMode==="VERTICAL"&&t.figmaPrimaryAxisSizingMode==="AUTO"||t.figmaLayoutMode==="HORIZONTAL"&&t.figmaPrimaryAxisSizingMode==="AUTO"||t.figmaLayoutMode==="GRID"&&t.figmaPrimaryAxisSizingMode==="AUTO",n=!!(e.figmaLayoutGrow&&e.figmaLayoutGrow>0),r=t.figmaLayoutMode==="VERTICAL"&&(e.figmaLayoutSizingVertical==="FILL"||n)||t.figmaLayoutMode==="HORIZONTAL"&&(e.figmaLayoutSizingHorizontal==="FILL"||n)||t.figmaLayoutMode==="GRID"&&(e.figmaLayoutSizingVertical==="FILL"||n);return i&&r}function Gn(e,t){let i=X(e),n=Vt(i);return{success:!0,nodesCreated:Ut(n),errorCount:0,processingTime:Date.now()-t,mockNodes:n,preprocessed:i}}function Vt(e){var t;return{id:`mock-${Date.now()}-${Math.random()}`,tag:e.tag||"FRAME",name:((t=e.text)==null?void 0:t.slice(0,20))||e.name||"Mock Node",layoutMode:e.figmaLayoutMode,layoutSizingVertical:e.figmaLayoutSizingVertical,layoutSizingHorizontal:e.figmaLayoutSizingHorizontal,display:e.display,figmaGridAutoFit:e.figmaGridAutoFit,children:e.children?e.children.map(Vt):[]}}function Ut(e){let t=1;return e.children&&(t+=e.children.reduce((i,n)=>i+Ut(n),0)),t}function Wt(e,t,i){return{success:e,nodesCreated:p.getNodesCreated(),errorCount:p.getErrorCount(),processingTime:Date.now()-t,nodeId:i,variablesSummary:Te(),mockNodes:void 0,preprocessed:void 0}}function _t(e){return typeof e=="boolean"?e?"True":"False":e==null?"Default":String(e)}function Xe(e,t){let i={};for(let[n,r]of Object.entries(t)){let a=e[n];a!==void 0&&(i[r]=_t(a))}return i}var Q=class{constructor(){this.mappings=[];this.fallbackBehavior="render-layers"}load(t){this.mappings=t.mappings,this.fallbackBehavior=t.fallbackBehavior}resolve(t){for(let i of this.mappings){if(i.pattern===t)return i;try{if(new RegExp(i.pattern).test(t))return i}catch(n){continue}}return null}getFallbackBehavior(){return this.fallbackBehavior}getMappings(){return[...this.mappings]}};var Bt={version:"1.0",mappings:[{pattern:"fidget/Button",figmaComponentKey:"FIGMA_KEY_BUTTON",variantMap:{variant:"Type",size:"Size",disabled:"State=Disabled"},collapse:!0},{pattern:"fidget/Input",figmaComponentKey:"FIGMA_KEY_INPUT",variantMap:{type:"Input Type",error:"State=Error"},collapse:!0},{pattern:"fidget/Select",figmaComponentKey:"FIGMA_KEY_SELECT",variantMap:{variant:"Type",disabled:"State=Disabled"},collapse:!0},{pattern:"fidget/Checkbox",figmaComponentKey:"FIGMA_KEY_CHECKBOX",variantMap:{checked:"State",disabled:"State=Disabled"},collapse:!0},{pattern:"fidget/Modal",figmaComponentKey:"FIGMA_KEY_MODAL",collapse:!0},{pattern:"fidget/Card",figmaComponentKey:"FIGMA_KEY_CARD",collapse:!1},{pattern:"fidget/Icon",figmaComponentKey:"FIGMA_KEY_ICON",variantMap:{name:"Icon Name"},collapse:!0}],fallbackBehavior:"render-layers"};var Ze=new Q;Ze.load(Bt);var je=new V;function $t(e){return u(this,null,function*(){var a;if(!e.reactComponent)return U(e);let t=Date.now();p.reset(),je.clear();let i=X(e);Xt(i);let n=yield R(()=>{var l;let o=figma.createFrame();return o.name=((l=i.reactComponent)==null?void 0:l.displayName)||"React Component",o.resize(D(i.width)||400,D(i.height)||300),o.layoutMode="VERTICAL",o.primaryAxisSizingMode="AUTO",o.counterAxisSizingMode="FIXED",figma.currentPage.appendChild(o),o},"figma-api","Creating main React container");if(!n)return{success:!1,nodesCreated:0,errorCount:1,processingTime:Date.now()-t};p.incrementNodesCreated();let r={total:0,collapsed:0,rendered:0,unmapped:0};return yield jt(n,i,r),yield R(()=>je.executeAll(),"layout","Executing React post-processing"),(a=figma.viewport)!=null&&a.scrollAndZoomIntoView&&figma.viewport.scrollAndZoomIntoView([n]),{success:!0,nodesCreated:p.getNodesCreated(),errorCount:p.getErrorCount(),processingTime:Date.now()-t,componentSummary:r}})}function Xt(e){if(e.reactComponent){let t=Ze.resolve(e.reactComponent.displayName);t&&(e.reactComponent.collapseSubtree=t.collapse,e.reactComponent.fidgetComponentId=t.figmaComponentKey,e.isCollapsedComponent=t.collapse)}if(e.children&&!e.isCollapsedComponent)for(let t of e.children)Xt(t)}function jt(e,t,i){return u(this,null,function*(){if(t.children)for(let n of t.children)yield Hn(n,e,t,i)})}function Hn(e,t,i,n){return u(this,null,function*(){var a,o;if(e.reactComponent&&n.total++,e.isCollapsedComponent&&((a=e.reactComponent)!=null&&a.fidgetComponentId)){let l=yield Vn(e);if(l){t.appendChild(l),p.incrementNodesCreated(),je.enqueue(new Z(l,e)),n.collapsed++;return}n.unmapped++}else e.reactComponent&&n.rendered++;let r=yield R(()=>u(this,null,function*(){let l=yield oe(e);if(l.type==="FRAME"){let s=le(l,e),g=yield se(s,e);t.appendChild(g);let y=ue(g,e);if(e.reactComponent){y.name=e.reactComponent.displayName;try{y.setPluginData("reactComponent",JSON.stringify({displayName:e.reactComponent.displayName,props:e.reactComponent.props,componentName:e.reactComponent.componentName}))}catch(z){}}return y}return t.appendChild(l),l}),"figma-api",`Creating React node: ${((o=e.reactComponent)==null?void 0:o.displayName)||e.tag||"unknown"}`);r&&(p.incrementNodesCreated(),r.type==="FRAME"&&e.children&&!e.isCollapsedComponent&&(yield jt(r,e,n)))})}function Vn(e){return u(this,null,function*(){let t=Ze.resolve(e.reactComponent.displayName);return t?yield R(()=>u(this,null,function*(){let n=(yield figma.importComponentByKeyAsync(t.figmaComponentKey)).createInstance();if(t.variantMap&&e.reactComponent){let o=Xe(e.reactComponent.props,t.variantMap);try{n.setProperties(o)}catch(l){}}let r=D(e.width)||100,a=D(e.height)||40;return n.resize(r,a),n.x=D(e.x)||0,n.y=D(e.y)||0,n}),"figma-api",`Importing Figma Component: ${t.figmaComponentKey}`):null})}var Un=`// CSS Variable Detection \u2014 tested in css-variables.test.js, keep in sync
const VARIABLE_PROPERTIES = [
  'color', 'backgroundColor', 'borderColor', 'gap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'fontSize', 'fontFamily', 'borderRadius', 'opacity',
  'boxShadow', 'fill', 'stroke',
];
const RESOLVE_SHORTHANDS = {
  background: ['backgroundColor'],
  border: ['borderColor', 'borderWidth'],
  borderTop: ['borderTopColor', 'borderTopWidth'],
  borderRight: ['borderRightColor', 'borderRightWidth'],
  borderBottom: ['borderBottomColor', 'borderBottomWidth'],
  borderLeft: ['borderLeftColor', 'borderLeftWidth'],
  outline: ['outlineColor', 'outlineWidth'],
  font: ['fontSize', 'fontFamily'],
};
const POSITIONAL_SHORTHANDS = {
  padding: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
  margin: ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'],
};
const VAR_REGEX = /var\\((--[^,)]+)/;
const VAR_REGEX_GLOBAL = /var\\((--[^,)]+)\\)/g;
const ALL_SHORTHANDS = Object.keys(RESOLVE_SHORTHANDS).concat(Object.keys(POSITIONAL_SHORTHANDS));

function camelToKebab(str) { return str.replace(/[A-Z]/g, m => '-' + m.toLowerCase()); }
function normalizeValue(val) {
  if (!val) return '';
  val = val.trim().toLowerCase();
  const hexMatch = val.match(/^#([0-9a-f]{3,8})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return \`rgb(\${r}, \${g}, \${b})\`;
    }
  }
  return val;
}

function resolveShorthandVars(vars, value, longhands, computed) {
  const matches = [...value.matchAll(VAR_REGEX_GLOBAL)];
  for (const match of matches) {
    const varName = match[1];
    const resolved = normalizeValue(computed.getPropertyValue(varName));
    if (!resolved) continue;
    for (const longhand of longhands) {
      if (vars[longhand]) continue;
      const computedVal = normalizeValue(computed.getPropertyValue(camelToKebab(longhand)));
      if (computedVal && computedVal.includes(resolved)) { vars[longhand] = varName; break; }
    }
  }
}

function expandPositionalShorthand(vars, value, longhands) {
  const tokens = value.trim().split(/\\s+/);
  const varTokens = tokens.map(t => { const m = t.match(VAR_REGEX); return m ? m[1] : null; });
  const mapping = varTokens.length === 1 ? [0,0,0,0] : varTokens.length === 2 ? [0,1,0,1] : varTokens.length === 3 ? [0,1,2,1] : [0,1,2,3];
  for (let i = 0; i < 4; i++) {
    const varName = varTokens[mapping[i]];
    if (varName && !vars[longhands[i]]) vars[longhands[i]] = varName;
  }
}

function processShorthand(vars, prop, value, computed) {
  if (!value || !VAR_REGEX.test(value)) return;
  if (RESOLVE_SHORTHANDS[prop]) resolveShorthandVars(vars, value, RESOLVE_SHORTHANDS[prop], computed);
  else if (POSITIONAL_SHORTHANDS[prop]) expandPositionalShorthand(vars, value, POSITIONAL_SHORTHANDS[prop]);
}

function extractCssVariables(element, styleSheets) {
  const vars = {};
  const computed = getComputedStyle(element);
  for (const prop of VARIABLE_PROPERTIES) {
    const val = element.style[prop];
    if (val) { const m = val.match(VAR_REGEX); if (m) vars[prop] = m[1]; }
  }
  for (const prop of ALL_SHORTHANDS) {
    const val = element.style[prop];
    if (val) processShorthand(vars, prop, val, computed);
  }
  for (const sheet of styleSheets) {
    try {
      for (const rule of sheet.cssRules || []) {
        if (!rule.selectorText || !element.matches(rule.selectorText)) continue;
        for (const prop of VARIABLE_PROPERTIES) {
          if (vars[prop]) continue;
          const val = rule.style[prop];
          if (!val) continue;
          const m = val.match(VAR_REGEX);
          if (m) vars[prop] = m[1];
        }
        for (const prop of ALL_SHORTHANDS) {
          const val = rule.style[prop];
          if (val) processShorthand(vars, prop, val, computed);
        }
      }
    } catch (e) { /* cross-origin */ }
  }
  return Object.keys(vars).length > 0 ? vars : undefined;
}

// Node ID counter for traceability
let nodeIdCounter = 0;
function generateNodeId() {
  return \`node-\${++nodeIdCounter}\`;
}

function extractStyles(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
  // Function to get original CSS values for pseudo-elements from stylesheets
  function getPseudoElementCSSValue(element, pseudoType, property) {
    // Check applied stylesheets for pseudo-element rules
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && rule.selectorText.includes(\`::\${pseudoType}\`)) {
            // Check if this rule applies to our element
            const baseSelector = rule.selectorText.replace(\`::\${pseudoType}\`, '');
            if (element.matches(baseSelector)) {
              if (rule.style[property]) {
                return rule.style[property];
              }
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    return null;
  }
  
  // Get original CSS values from inline styles or stylesheets
  function getOriginalCSSValue(property) {
    // Check inline styles first
    if (element.style[property]) {
      return element.style[property];
    }
    
    // Check applied stylesheets
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && element.matches(rule.selectorText)) {
            if (rule.style[property]) {
              return rule.style[property];
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    
    // For display property, return null if not explicitly set (allows semantic defaults)
    if (property === 'display') {
      return null;
    }
    
    // Default to 'auto' for width and height if no explicit value found
    if (property === 'width' || property === 'height') {
      return 'auto';
    }
    
    // For position properties, return null if not explicitly set
    if (['top', 'right', 'bottom', 'left'].includes(property)) {
      return null;
    }
    
    // For grid template properties, return null if not explicitly set
    if (['gridTemplateColumns', 'gridTemplateRows', 'gridTemplateAreas'].includes(property)) {
      return null;
    }
    
    // Fallback to computed value for other properties
    return style[property];
  }
  
  // Get semantic HTML default display values
  function getSemanticDefault(tagName) {
    const semanticDefaults = {
      // Original elements
      'BUTTON': 'inline-block',
      'INPUT': 'inline-block',
      'SELECT': 'inline-block',
      'TEXTAREA': 'inline-block',
      'IMG': 'inline-block',
      'SPAN': 'inline',
      'A': 'inline',
      'STRONG': 'inline',
      'EM': 'inline',
      'CODE': 'inline',
      
      // Added elements organized by display type
      // inline-block
      'SVG': 'inline-block',

      // block
      'DIV': 'block',
      'P': 'block',
      'H1': 'block',
      'H2': 'block',
      'H3': 'block',
      'H4': 'block',
      'H5': 'block',
      'H6': 'block',
      'HEADER': 'block',
      'FOOTER': 'block',
      'SECTION': 'block',
      'ARTICLE': 'block',
      'NAV': 'block',
      'MAIN': 'block',
      'ASIDE': 'block',
      'UL': 'block',
      'OL': 'block',
      'DL': 'block',
      'FORM': 'block',
      'ADDRESS': 'block',
      'BLOCKQUOTE': 'block',
      'FIGURE': 'block',

      // inline
      'B': 'inline',
      'I': 'inline',
      'Q': 'inline',
      'CITE': 'inline',
      'SAMP': 'inline',
      'KBD': 'inline',
      'SMALL': 'inline',
      'SUB': 'inline',
      'SUP': 'inline',
      'U': 'inline',

      // other display types
      'LI': 'list-item',
      'TABLE': 'table',
      'THEAD': 'table-header-group',
      'TBODY': 'table-row-group',
      'TFOOT': 'table-footer-group',
      'TR': 'table-row',
      'TH': 'table-cell',
      'TD': 'table-cell',
      'CAPTION': 'table-caption',

      // none (elements typically not rendered)
      'SCRIPT': 'none',
      'STYLE': 'none',
      'HEAD': 'none',
      'META': 'none',
      'LINK': 'none'
    };
    return semanticDefaults[tagName] || 'block';
  }
  
  // Get the display value using semantic defaults with explicit CSS overrides
  function getDisplayValue() {
    const explicitDisplay = getOriginalCSSValue('display');
    const semanticDefault = getSemanticDefault(element.tagName.toUpperCase());
    
    // If display was explicitly set, use that value
    if (explicitDisplay && explicitDisplay !== 'initial' && explicitDisplay !== 'unset') {
      return explicitDisplay;
    }
    
    // Use semantic default when no explicit CSS found
    return semanticDefault;
  }
  
  // Basic data structure
  const nodeData = {
    nodeId: generateNodeId(),
    tag: element.tagName.toUpperCase(),
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
    // Original CSS width/height values
    widthCSS: getOriginalCSSValue('width'),
    heightCSS: getOriginalCSSValue('height'),
    backgroundColor: style.backgroundColor,
    borderRadius: parseFloat(style.borderRadius) || 0,
    opacity: parseFloat(style.opacity) || 1,
    
    // Border properties \u2014 check individual sides when shorthand returns 0
    // (border-width shorthand returns 0 for mixed borders like "border-bottom: 2px solid")
    borderWidth: parseFloat(style.borderWidth) || Math.max(
      parseFloat(style.borderTopWidth) || 0,
      parseFloat(style.borderRightWidth) || 0,
      parseFloat(style.borderBottomWidth) || 0,
      parseFloat(style.borderLeftWidth) || 0
    ),
    borderTopWidth: parseFloat(style.borderTopWidth) || 0,
    borderRightWidth: parseFloat(style.borderRightWidth) || 0,
    borderBottomWidth: parseFloat(style.borderBottomWidth) || 0,
    borderLeftWidth: parseFloat(style.borderLeftWidth) || 0,
    borderColor: style.borderColor,
    borderStyle: style.borderStyle,
    
    // Box model
    padding: {
      top: parseFloat(style.paddingTop) || 0,
      right: parseFloat(style.paddingRight) || 0,
      bottom: parseFloat(style.paddingBottom) || 0,
      left: parseFloat(style.paddingLeft) || 0
    },
    margin: {
      top: parseFloat(style.marginTop) || 0,
      right: parseFloat(style.marginRight) || 0,
      bottom: parseFloat(style.marginBottom) || 0,
      left: parseFloat(style.marginLeft) || 0
    },
    
    // Width constraints (skip if null)
    ...(parseFloat(style.minWidth) ? { minWidth: parseFloat(style.minWidth) } : {}),
    ...(parseFloat(style.maxWidth) ? { maxWidth: parseFloat(style.maxWidth) } : {}),
    
    // Layout properties - use corrected display value
    display: getDisplayValue(),
    position: style.position,
    zIndex: style.zIndex !== 'auto' ? parseInt(style.zIndex) : 0,
    
    // Position offsets (for positioned elements) - only capture explicitly set values
    top: getOriginalCSSValue('top') ? parseFloat(getOriginalCSSValue('top')) : undefined,
    right: getOriginalCSSValue('right') ? parseFloat(getOriginalCSSValue('right')) : undefined,
    bottom: getOriginalCSSValue('bottom') ? parseFloat(getOriginalCSSValue('bottom')) : undefined,
    left: getOriginalCSSValue('left') ? parseFloat(getOriginalCSSValue('left')) : undefined,
    
    // Flexbox properties (only if display is flex)
    ...(style.display === 'flex' || style.display === 'inline-flex' ? {
      flexDirection: style.flexDirection,
      justifyContent: style.justifyContent,
      alignItems: style.alignItems,
      flexWrap: style.flexWrap,
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Flex item properties (always include as elements can be flex items)
    flexGrow: parseFloat(style.flexGrow) || 0,
    flexShrink: parseFloat(style.flexShrink) || 1,
    flexBasis: style.flexBasis !== 'auto' ? style.flexBasis : undefined,
    alignSelf: style.alignSelf !== 'auto' ? style.alignSelf : undefined,
    
    // Grid properties (only if display is grid, skip null values)
    ...(style.display === 'grid' || style.display === 'inline-grid' ? {
      ...(getOriginalCSSValue('gridTemplateColumns') ? { gridTemplateColumns: getOriginalCSSValue('gridTemplateColumns') } : {}),
      ...(getOriginalCSSValue('gridTemplateRows') ? { gridTemplateRows: getOriginalCSSValue('gridTemplateRows') } : {}),
      ...(getOriginalCSSValue('gridTemplateAreas') ? { gridTemplateAreas: getOriginalCSSValue('gridTemplateAreas') } : {}),
      ...(getOriginalCSSValue('gridGap') || style.gridGap !== 'normal' ? { gridGap: getOriginalCSSValue('gridGap') || style.gridGap } : {}),
      ...(getOriginalCSSValue('gridColumnGap') || style.gridColumnGap !== 'normal' ? { gridColumnGap: getOriginalCSSValue('gridColumnGap') || style.gridColumnGap } : {}),
      ...(getOriginalCSSValue('gridRowGap') || style.gridRowGap !== 'normal' ? { gridRowGap: getOriginalCSSValue('gridRowGap') || style.gridRowGap } : {}),
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Box sizing
    boxSizing: style.boxSizing,
    
    // Overflow
    overflow: style.overflow,
    
    // Shadow effects (skip if null)
    ...(style.boxShadow !== 'none' ? { boxShadow: style.boxShadow } : {}),
    ...(style.textShadow !== 'none' ? { textShadow: style.textShadow } : {}),
    
    // Transform (skip if null)
    ...(style.transform !== 'none' ? { transform: style.transform } : {}),
    
    // Background image (skip if null)
    ...(style.backgroundImage !== 'none' ? { backgroundImage: style.backgroundImage } : {}),
    
    // Text alignment (for all elements, not just text nodes)
    textAlign: style.textAlign,
    
    children: []
  };

  // CSS Variable references
  const cssVars = extractCssVariables(element, document.styleSheets);
  if (cssVars) nodeData.cssVariables = cssVars;

  // Handle IMG elements
  if (element.tagName.toUpperCase() === 'IMG') {
    nodeData.imageData = {
      src: element.src,
      alt: element.alt || '',
      naturalWidth: element.naturalWidth,
      naturalHeight: element.naturalHeight,
      loading: element.complete ? 'loaded' : 'loading'
    };
  }
  
  // Handle SVG elements - don't process children
  if (element.tagName.toUpperCase() === 'SVG') {
    return nodeData;
  }

  // Handle INPUT/TEXTAREA \u2014 text lives in .value or .placeholder, not child nodes
  const tag = element.tagName.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    const value = element.value;
    const placeholder = element.placeholder;

    if (value) {
      nodeData.text = value;
      nodeData.isPlaceholder = false;
      nodeData.color = style.color;
      nodeData.fontSize = parseFloat(style.fontSize);
      nodeData.fontFamily = style.fontFamily;
      nodeData.fontWeight = style.fontWeight;
      nodeData.fontStyle = style.fontStyle;
      nodeData.textAlign = style.textAlign;
      nodeData.lineHeight = style.lineHeight;
      nodeData.letterSpacing = parseFloat(style.letterSpacing) || 0;
      nodeData.textDecoration = style.textDecoration;
      nodeData.textTransform = style.textTransform;
    } else if (placeholder) {
      const placeholderStyle = window.getComputedStyle(element, '::placeholder');
      nodeData.text = placeholder;
      nodeData.isPlaceholder = true;
      nodeData.color = placeholderStyle.color;
      nodeData.fontSize = parseFloat(style.fontSize);
      nodeData.fontFamily = style.fontFamily;
      nodeData.fontWeight = style.fontWeight;
      nodeData.fontStyle = style.fontStyle;
      nodeData.textAlign = style.textAlign;
      nodeData.lineHeight = style.lineHeight;
      nodeData.letterSpacing = parseFloat(style.letterSpacing) || 0;
      nodeData.textDecoration = style.textDecoration;
      nodeData.textTransform = style.textTransform;
    }
  }

  // Handle Text
  if (element.childNodes.length === 1 && element.childNodes[0].nodeType === Node.TEXT_NODE) {
    nodeData.text = element.innerText;
    nodeData.color = style.color;
    nodeData.fontSize = parseFloat(style.fontSize);
    nodeData.fontFamily = style.fontFamily;
    nodeData.fontWeight = style.fontWeight;
    nodeData.fontStyle = style.fontStyle;
    nodeData.textAlign = style.textAlign;
    nodeData.lineHeight = style.lineHeight;
    nodeData.letterSpacing = parseFloat(style.letterSpacing) || 0;
    nodeData.textDecoration = style.textDecoration;
    nodeData.textTransform = style.textTransform;
  }

  // Extract pseudo-elements
  const pseudoElements = [];
  
  // Add grid item properties if parent is grid
  const parent = element.parentElement;
  if (parent && (window.getComputedStyle(parent).display === 'grid' || window.getComputedStyle(parent).display === 'inline-grid')) {
    if (style.gridColumn !== 'auto') nodeData.gridColumn = style.gridColumn;
    if (style.gridRow !== 'auto') nodeData.gridRow = style.gridRow;
    if (style.gridArea !== 'auto') nodeData.gridArea = style.gridArea;
  }
  
  // Check for ::before pseudo-element
  const beforeStyle = window.getComputedStyle(element, '::before');
  if (beforeStyle.content && beforeStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_BEFORE',
      content: beforeStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: beforeStyle.color,
      fontSize: parseFloat(beforeStyle.fontSize),
      fontFamily: beforeStyle.fontFamily,
      fontWeight: beforeStyle.fontWeight,
      backgroundColor: beforeStyle.backgroundColor,
      width: parseFloat(beforeStyle.width) || 0,
      height: parseFloat(beforeStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'before', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'before', 'height') || 'auto',
      borderRadius: parseFloat(beforeStyle.borderRadius) || 0,
      position: beforeStyle.position,
      display: beforeStyle.display
    };
    
    // Add flex properties if display is flex
    if (beforeStyle.display === 'flex' || beforeStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'before', 'justify-content') || beforeStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'before', 'align-items') || beforeStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'before', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'before', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'before', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'before', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  // Check for ::after pseudo-element
  const afterStyle = window.getComputedStyle(element, '::after');
  if (afterStyle.content && afterStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_AFTER',
      content: afterStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: afterStyle.color,
      fontSize: parseFloat(afterStyle.fontSize),
      fontFamily: afterStyle.fontFamily,
      fontWeight: afterStyle.fontWeight,
      backgroundColor: afterStyle.backgroundColor,
      width: parseFloat(afterStyle.width) || 0,
      height: parseFloat(afterStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'after', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'after', 'height') || 'auto',
      borderRadius: parseFloat(afterStyle.borderRadius) || 0,
      position: afterStyle.position,
      display: afterStyle.display
    };
    
    // Add flex properties if display is flex
    if (afterStyle.display === 'flex' || afterStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'after', 'justify-content') || afterStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'after', 'align-items') || afterStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'after', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'after', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'after', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'after', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  if (pseudoElements.length > 0) {
    nodeData.pseudoElements = pseudoElements;
  }

  // Recursively get children (including inline text nodes for mixed content)
  Array.from(element.childNodes).forEach(child => {
    if (child.nodeType === Node.ELEMENT_NODE) {
      nodeData.children.push(extractStyles(child));
    } else if (child.nodeType === Node.TEXT_NODE) {
      // Collapse whitespace like browser (white-space: normal)
      const collapsed = child.textContent.replace(/\\s+/g, ' ');
      if (!collapsed.trim()) return;
      if (element.childNodes.length === 1) return;
      nodeData.children.push({
        tag: 'TEXT_NODE',
        text: collapsed,
        display: 'inline',
        color: style.color,
        fontSize: parseFloat(style.fontSize),
        fontFamily: style.fontFamily,
        fontWeight: style.fontWeight,
        fontStyle: style.fontStyle,
        textAlign: style.textAlign,
        lineHeight: style.lineHeight,
        letterSpacing: parseFloat(style.letterSpacing) || 0,
        textDecoration: style.textDecoration,
        textTransform: style.textTransform,
        cssVariables: nodeData.cssVariables || {},
        children: [],
      });
    }
  });

  return nodeData;
}

// Export for use in the demo app, the diagnose CLI, and manual console use.
window.extractStyles = extractStyles;

// DevTools console usage.
//
// \`copy\` exists only in the DevTools console, so its presence means a human pasted
// this in \u2014 as opposed to a page loading it as a <script> (the demo and the diagnose
// CLI both do that and call window.extractStyles themselves, so they must stay quiet).
//
// $0 is whatever is selected in the Elements panel. It is NOT a picker: if nothing is
// selected there is nothing to capture. This used to fail silently, which looked
// exactly like a broken script, so say so instead.
if (typeof copy !== 'undefined') {
  var rosettaSelected = (typeof $0 !== 'undefined') ? $0 : null;

  if (rosettaSelected && rosettaSelected.nodeType === 1) {
    copy(JSON.stringify(extractStyles(rosettaSelected)));
    console.log(
      '%c\u2705 Rosetta: capture copied to clipboard.',
      'color:#4ec57f;font-weight:600',
      '\\nPaste it into the plugin\\'s text area, then click "Create Layers".'
    );
  } else {
    console.warn(
      '\u26A0\uFE0F Rosetta: nothing captured \u2014 no element is selected.\\n' +
      '\\n' +
      'This script has no element picker; it reads whatever the DevTools Elements\\n' +
      'panel has selected ($0).\\n' +
      '\\n' +
      '  1. Open the Elements panel and click the element you want to capture.\\n' +
      '  2. Then run:  copy(JSON.stringify(extractStyles($0)))\\n' +
      '\\n' +
      'extractStyles(el) is available now, so you can also target any element\\n' +
      'directly, e.g.:  copy(JSON.stringify(extractStyles(document.body)))'
    );
  }
}`,Wn=`// CSS Variable Detection \u2014 tested in css-variables.test.js, keep in sync
const VARIABLE_PROPERTIES = [
  'color', 'backgroundColor', 'borderColor', 'gap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'fontSize', 'fontFamily', 'borderRadius', 'opacity',
  'boxShadow', 'fill', 'stroke',
];
const RESOLVE_SHORTHANDS = {
  background: ['backgroundColor'],
  border: ['borderColor', 'borderWidth'],
  borderTop: ['borderTopColor', 'borderTopWidth'],
  borderRight: ['borderRightColor', 'borderRightWidth'],
  borderBottom: ['borderBottomColor', 'borderBottomWidth'],
  borderLeft: ['borderLeftColor', 'borderLeftWidth'],
  outline: ['outlineColor', 'outlineWidth'],
  font: ['fontSize', 'fontFamily'],
};
const POSITIONAL_SHORTHANDS = {
  padding: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
  margin: ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'],
};
const VAR_REGEX = /var\\((--[^,)]+)/;
const VAR_REGEX_GLOBAL = /var\\((--[^,)]+)\\)/g;
const ALL_SHORTHANDS = Object.keys(RESOLVE_SHORTHANDS).concat(Object.keys(POSITIONAL_SHORTHANDS));

function camelToKebab(str) { return str.replace(/[A-Z]/g, m => '-' + m.toLowerCase()); }
function normalizeValue(val) {
  if (!val) return '';
  val = val.trim().toLowerCase();
  const hexMatch = val.match(/^#([0-9a-f]{3,8})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return \`rgb(\${r}, \${g}, \${b})\`;
    }
  }
  return val;
}

function resolveShorthandVars(vars, value, longhands, computed) {
  const matches = [...value.matchAll(VAR_REGEX_GLOBAL)];
  for (const match of matches) {
    const varName = match[1];
    const resolved = normalizeValue(computed.getPropertyValue(varName));
    if (!resolved) continue;
    for (const longhand of longhands) {
      if (vars[longhand]) continue;
      const computedVal = normalizeValue(computed.getPropertyValue(camelToKebab(longhand)));
      if (computedVal && computedVal.includes(resolved)) { vars[longhand] = varName; break; }
    }
  }
}

function expandPositionalShorthand(vars, value, longhands) {
  const tokens = value.trim().split(/\\s+/);
  const varTokens = tokens.map(t => { const m = t.match(VAR_REGEX); return m ? m[1] : null; });
  const mapping = varTokens.length === 1 ? [0,0,0,0] : varTokens.length === 2 ? [0,1,0,1] : varTokens.length === 3 ? [0,1,2,1] : [0,1,2,3];
  for (let i = 0; i < 4; i++) {
    const varName = varTokens[mapping[i]];
    if (varName && !vars[longhands[i]]) vars[longhands[i]] = varName;
  }
}

function processShorthand(vars, prop, value, computed) {
  if (!value || !VAR_REGEX.test(value)) return;
  if (RESOLVE_SHORTHANDS[prop]) resolveShorthandVars(vars, value, RESOLVE_SHORTHANDS[prop], computed);
  else if (POSITIONAL_SHORTHANDS[prop]) expandPositionalShorthand(vars, value, POSITIONAL_SHORTHANDS[prop]);
}

function extractCssVariables(element, styleSheets) {
  const vars = {};
  const computed = getComputedStyle(element);
  for (const prop of VARIABLE_PROPERTIES) {
    const val = element.style[prop];
    if (val) { const m = val.match(VAR_REGEX); if (m) vars[prop] = m[1]; }
  }
  for (const prop of ALL_SHORTHANDS) {
    const val = element.style[prop];
    if (val) processShorthand(vars, prop, val, computed);
  }
  for (const sheet of styleSheets) {
    try {
      for (const rule of sheet.cssRules || []) {
        if (!rule.selectorText || !element.matches(rule.selectorText)) continue;
        for (const prop of VARIABLE_PROPERTIES) {
          if (vars[prop]) continue;
          const val = rule.style[prop];
          if (!val) continue;
          const m = val.match(VAR_REGEX);
          if (m) vars[prop] = m[1];
        }
        for (const prop of ALL_SHORTHANDS) {
          const val = rule.style[prop];
          if (val) processShorthand(vars, prop, val, computed);
        }
      }
    } catch (e) { /* cross-origin */ }
  }
  return Object.keys(vars).length > 0 ? vars : undefined;
}

// Node ID counter for traceability
let nodeIdCounter = 0;
function generateNodeId() {
  return \`node-\${++nodeIdCounter}\`;
}

// React Fiber Metadata Extraction
function getReactFiber(element) {
  const fiberKey = Object.keys(element).find(k =>
    k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
  );
  return fiberKey ? element[fiberKey] : null;
}

function getDisplayName(fiberType) {
  if (!fiberType) return null;
  if (fiberType.displayName) return fiberType.displayName;
  if (fiberType.name) return fiberType.name;
  if (fiberType.render) return getDisplayName(fiberType.render);
  if (fiberType.type) return getDisplayName(fiberType.type);
  return null;
}

function safeSerialize(value, seen, depth) {
  if (depth <= 0) return '[Max Depth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'function') return '[Function: ' + (value.name || 'anonymous') + ']';
  if (typeof value === 'symbol') return value.toString();
  if (typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (Array.isArray(value)) return value.slice(0, 20).map(v => safeSerialize(v, seen, depth - 1));
  if (value.$$typeof) return '[ReactElement: ' + (getDisplayName(value.type) || 'Unknown') + ']';
  var result = {};
  Object.keys(value).forEach(function(k) { result[k] = safeSerialize(value[k], seen, depth - 1); });
  return result;
}

function serializeProps(memoizedProps) {
  if (!memoizedProps || typeof memoizedProps !== 'object') return {};
  var result = {};
  var seen = new WeakSet();
  Object.keys(memoizedProps).forEach(function(key) {
    if (key === 'children') return;
    result[key] = safeSerialize(memoizedProps[key], seen, 3);
  });
  return result;
}

function serializeState(memoizedState) {
  if (!memoizedState) return {};
  var result = {};
  var seen = new WeakSet();
  var hook = memoizedState;
  var index = 0;
  while (hook) {
    if (hook.memoizedState !== undefined && hook.queue !== null) {
      result['state_' + index] = safeSerialize(hook.memoizedState, seen, 3);
    }
    hook = hook.next;
    index++;
  }
  return result;
}

function extractReactMetadata(element) {
  var fiber = getReactFiber(element);
  if (!fiber) return null;

  // Walk past host fibers (string types like 'div', 'button')
  var componentFiber = fiber;
  while (componentFiber && typeof componentFiber.type === 'string') {
    componentFiber = componentFiber.return;
  }
  if (!componentFiber || !componentFiber.type) return null;

  // Collect candidate component fibers up to the next DOM element boundary
  var candidates = [];
  var walker = componentFiber;
  for (var i = 0; i < 15 && walker; i++) {
    if (typeof walker.type === 'string') break;
    var name = getDisplayName(walker.type);
    if (name) {
      candidates.push({ fiber: walker, name: name });
    }
    walker = walker.return;
  }

  if (candidates.length === 0) return null;

  // Select best: prefer fidget, then packaged names, then nearest
  var best = null;
  for (var c = 0; c < candidates.length; c++) {
    if (candidates[c].name.toLowerCase().includes('fidget')) { best = candidates[c]; break; }
  }
  if (!best) {
    for (var c = 0; c < candidates.length; c++) {
      if (candidates[c].name.includes('/')) { best = candidates[c]; break; }
    }
  }
  if (!best) best = candidates[0];

  return {
    displayName: best.name,
    componentName: best.name.split('/').pop() || best.name,
    packageName: best.name.split('/')[0] || '',
    props: serializeProps(best.fiber.memoizedProps),
    state: serializeState(best.fiber.memoizedState),
    isFidgetComponent: best.name.toLowerCase().includes('fidget'),
    collapseSubtree: false
  };
}

function extractStyles(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
  // Function to get original CSS values for pseudo-elements from stylesheets
  function getPseudoElementCSSValue(element, pseudoType, property) {
    // Check applied stylesheets for pseudo-element rules
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && rule.selectorText.includes(\`::\${pseudoType}\`)) {
            // Check if this rule applies to our element
            const baseSelector = rule.selectorText.replace(\`::\${pseudoType}\`, '');
            if (element.matches(baseSelector)) {
              if (rule.style[property]) {
                return rule.style[property];
              }
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    return null;
  }
  
  // Get original CSS values from inline styles or stylesheets
  function getOriginalCSSValue(property) {
    // Check inline styles first
    if (element.style[property]) {
      return element.style[property];
    }
    
    // Check applied stylesheets
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && element.matches(rule.selectorText)) {
            if (rule.style[property]) {
              return rule.style[property];
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    
    // For display property, return null if not explicitly set (allows semantic defaults)
    if (property === 'display') {
      return null;
    }
    
    // Default to 'auto' for width and height if no explicit value found
    if (property === 'width' || property === 'height') {
      return 'auto';
    }
    
    // For position properties, return null if not explicitly set
    if (['top', 'right', 'bottom', 'left'].includes(property)) {
      return null;
    }
    
    // For grid template properties, return null if not explicitly set
    if (['gridTemplateColumns', 'gridTemplateRows', 'gridTemplateAreas'].includes(property)) {
      return null;
    }
    
    // Fallback to computed value for other properties
    return style[property];
  }
  
  // Get semantic HTML default display values
  function getSemanticDefault(tagName) {
    const semanticDefaults = {
      // Original elements
      'BUTTON': 'inline-block',
      'INPUT': 'inline-block',
      'SELECT': 'inline-block',
      'TEXTAREA': 'inline-block',
      'IMG': 'inline-block',
      'SPAN': 'inline',
      'A': 'inline',
      'STRONG': 'inline',
      'EM': 'inline',
      'CODE': 'inline',
      
      // Added elements organized by display type
      // inline-block
      'SVG': 'inline-block',

      // block
      'DIV': 'block',
      'P': 'block',
      'H1': 'block',
      'H2': 'block',
      'H3': 'block',
      'H4': 'block',
      'H5': 'block',
      'H6': 'block',
      'HEADER': 'block',
      'FOOTER': 'block',
      'SECTION': 'block',
      'ARTICLE': 'block',
      'NAV': 'block',
      'MAIN': 'block',
      'ASIDE': 'block',
      'UL': 'block',
      'OL': 'block',
      'DL': 'block',
      'FORM': 'block',
      'ADDRESS': 'block',
      'BLOCKQUOTE': 'block',
      'FIGURE': 'block',

      // inline
      'B': 'inline',
      'I': 'inline',
      'Q': 'inline',
      'CITE': 'inline',
      'SAMP': 'inline',
      'KBD': 'inline',
      'SMALL': 'inline',
      'SUB': 'inline',
      'SUP': 'inline',
      'U': 'inline',

      // other display types
      'LI': 'list-item',
      'TABLE': 'table',
      'THEAD': 'table-header-group',
      'TBODY': 'table-row-group',
      'TFOOT': 'table-footer-group',
      'TR': 'table-row',
      'TH': 'table-cell',
      'TD': 'table-cell',
      'CAPTION': 'table-caption',

      // none (elements typically not rendered)
      'SCRIPT': 'none',
      'STYLE': 'none',
      'HEAD': 'none',
      'META': 'none',
      'LINK': 'none'
    };
    return semanticDefaults[tagName] || 'block';
  }
  
  // Get the display value using semantic defaults with explicit CSS overrides
  function getDisplayValue() {
    const explicitDisplay = getOriginalCSSValue('display');
    const semanticDefault = getSemanticDefault(element.tagName.toUpperCase());
    
    // If display was explicitly set, use that value
    if (explicitDisplay && explicitDisplay !== 'initial' && explicitDisplay !== 'unset') {
      return explicitDisplay;
    }
    
    // Use semantic default when no explicit CSS found
    return semanticDefault;
  }
  
  // Basic data structure
  const nodeData = {
    nodeId: generateNodeId(),
    tag: element.tagName.toUpperCase(),
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
    // Original CSS width/height values
    widthCSS: getOriginalCSSValue('width'),
    heightCSS: getOriginalCSSValue('height'),
    backgroundColor: style.backgroundColor,
    borderRadius: parseFloat(style.borderRadius) || 0,
    opacity: parseFloat(style.opacity) || 1,
    
    // Border properties
    borderWidth: parseFloat(style.borderWidth) || 0,
    borderColor: style.borderColor,
    borderStyle: style.borderStyle,
    
    // Box model
    padding: {
      top: parseFloat(style.paddingTop) || 0,
      right: parseFloat(style.paddingRight) || 0,
      bottom: parseFloat(style.paddingBottom) || 0,
      left: parseFloat(style.paddingLeft) || 0
    },
    margin: {
      top: parseFloat(style.marginTop) || 0,
      right: parseFloat(style.marginRight) || 0,
      bottom: parseFloat(style.marginBottom) || 0,
      left: parseFloat(style.marginLeft) || 0
    },
    
    // Width constraints (skip if null)
    ...(parseFloat(style.minWidth) ? { minWidth: parseFloat(style.minWidth) } : {}),
    ...(parseFloat(style.maxWidth) ? { maxWidth: parseFloat(style.maxWidth) } : {}),
    
    // Layout properties - use corrected display value
    display: getDisplayValue(),
    position: style.position,
    zIndex: style.zIndex !== 'auto' ? parseInt(style.zIndex) : 0,
    
    // Position offsets (for positioned elements) - only capture explicitly set values
    top: getOriginalCSSValue('top') ? parseFloat(getOriginalCSSValue('top')) : undefined,
    right: getOriginalCSSValue('right') ? parseFloat(getOriginalCSSValue('right')) : undefined,
    bottom: getOriginalCSSValue('bottom') ? parseFloat(getOriginalCSSValue('bottom')) : undefined,
    left: getOriginalCSSValue('left') ? parseFloat(getOriginalCSSValue('left')) : undefined,
    
    // Flexbox properties (only if display is flex)
    ...(style.display === 'flex' || style.display === 'inline-flex' ? {
      flexDirection: style.flexDirection,
      justifyContent: style.justifyContent,
      alignItems: style.alignItems,
      flexWrap: style.flexWrap,
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Flex item properties (always include as elements can be flex items)
    flexGrow: parseFloat(style.flexGrow) || 0,
    flexShrink: parseFloat(style.flexShrink) || 1,
    flexBasis: style.flexBasis !== 'auto' ? style.flexBasis : undefined,
    
    // Grid properties (only if display is grid, skip null values)
    ...(style.display === 'grid' || style.display === 'inline-grid' ? {
      ...(getOriginalCSSValue('gridTemplateColumns') ? { gridTemplateColumns: getOriginalCSSValue('gridTemplateColumns') } : {}),
      ...(getOriginalCSSValue('gridTemplateRows') ? { gridTemplateRows: getOriginalCSSValue('gridTemplateRows') } : {}),
      ...(getOriginalCSSValue('gridTemplateAreas') ? { gridTemplateAreas: getOriginalCSSValue('gridTemplateAreas') } : {}),
      ...(getOriginalCSSValue('gridGap') || style.gridGap !== 'normal' ? { gridGap: getOriginalCSSValue('gridGap') || style.gridGap } : {}),
      ...(getOriginalCSSValue('gridColumnGap') || style.gridColumnGap !== 'normal' ? { gridColumnGap: getOriginalCSSValue('gridColumnGap') || style.gridColumnGap } : {}),
      ...(getOriginalCSSValue('gridRowGap') || style.gridRowGap !== 'normal' ? { gridRowGap: getOriginalCSSValue('gridRowGap') || style.gridRowGap } : {}),
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Box sizing
    boxSizing: style.boxSizing,
    
    // Overflow
    overflow: style.overflow,
    
    // Shadow effects (skip if null)
    ...(style.boxShadow !== 'none' ? { boxShadow: style.boxShadow } : {}),
    ...(style.textShadow !== 'none' ? { textShadow: style.textShadow } : {}),
    
    // Transform (skip if null)
    ...(style.transform !== 'none' ? { transform: style.transform } : {}),
    
    // Background image (skip if null)
    ...(style.backgroundImage !== 'none' ? { backgroundImage: style.backgroundImage } : {}),
    
    // Text alignment (for all elements, not just text nodes)
    textAlign: style.textAlign,
    
    children: []
  };

  // CSS Variable references
  const cssVars = extractCssVariables(element, document.styleSheets);
  if (cssVars) nodeData.cssVariables = cssVars;

  // Handle IMG elements
  if (element.tagName.toUpperCase() === 'IMG') {
    nodeData.imageData = {
      src: element.src,
      alt: element.alt || '',
      naturalWidth: element.naturalWidth,
      naturalHeight: element.naturalHeight,
      loading: element.complete ? 'loaded' : 'loading'
    };
  }
  
  // Handle SVG elements - don't process children
  if (element.tagName.toUpperCase() === 'SVG') {
    // React metadata injection
    var reactMeta = extractReactMetadata(element);
    if (reactMeta) {
      nodeData.reactComponent = reactMeta;
    }
    return nodeData;
  }

  // Handle Text
  if (element.childNodes.length === 1 && element.childNodes[0].nodeType === Node.TEXT_NODE) {
    nodeData.text = element.innerText;
    nodeData.color = style.color;
    nodeData.fontSize = parseFloat(style.fontSize);
    nodeData.fontFamily = style.fontFamily;
    nodeData.fontWeight = style.fontWeight;
    nodeData.fontStyle = style.fontStyle;
    nodeData.textAlign = style.textAlign;
    nodeData.lineHeight = style.lineHeight;
    nodeData.letterSpacing = parseFloat(style.letterSpacing) || 0;
    nodeData.textDecoration = style.textDecoration;
    nodeData.textTransform = style.textTransform;
  }

  // Extract pseudo-elements
  const pseudoElements = [];
  
  // Add grid item properties if parent is grid
  const parent = element.parentElement;
  if (parent && (window.getComputedStyle(parent).display === 'grid' || window.getComputedStyle(parent).display === 'inline-grid')) {
    if (style.gridColumn !== 'auto') nodeData.gridColumn = style.gridColumn;
    if (style.gridRow !== 'auto') nodeData.gridRow = style.gridRow;
    if (style.gridArea !== 'auto') nodeData.gridArea = style.gridArea;
  }
  
  // Check for ::before pseudo-element
  const beforeStyle = window.getComputedStyle(element, '::before');
  if (beforeStyle.content && beforeStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_BEFORE',
      content: beforeStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: beforeStyle.color,
      fontSize: parseFloat(beforeStyle.fontSize),
      fontFamily: beforeStyle.fontFamily,
      fontWeight: beforeStyle.fontWeight,
      backgroundColor: beforeStyle.backgroundColor,
      width: parseFloat(beforeStyle.width) || 0,
      height: parseFloat(beforeStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'before', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'before', 'height') || 'auto',
      borderRadius: parseFloat(beforeStyle.borderRadius) || 0,
      position: beforeStyle.position,
      display: beforeStyle.display
    };
    
    // Add flex properties if display is flex
    if (beforeStyle.display === 'flex' || beforeStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'before', 'justify-content') || beforeStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'before', 'align-items') || beforeStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'before', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'before', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'before', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'before', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  // Check for ::after pseudo-element
  const afterStyle = window.getComputedStyle(element, '::after');
  if (afterStyle.content && afterStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_AFTER',
      content: afterStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: afterStyle.color,
      fontSize: parseFloat(afterStyle.fontSize),
      fontFamily: afterStyle.fontFamily,
      fontWeight: afterStyle.fontWeight,
      backgroundColor: afterStyle.backgroundColor,
      width: parseFloat(afterStyle.width) || 0,
      height: parseFloat(afterStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'after', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'after', 'height') || 'auto',
      borderRadius: parseFloat(afterStyle.borderRadius) || 0,
      position: afterStyle.position,
      display: afterStyle.display
    };
    
    // Add flex properties if display is flex
    if (afterStyle.display === 'flex' || afterStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'after', 'justify-content') || afterStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'after', 'align-items') || afterStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'after', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'after', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'after', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'after', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  if (pseudoElements.length > 0) {
    nodeData.pseudoElements = pseudoElements;
  }

  // Recursively get children
  Array.from(element.children).forEach(child => {
    nodeData.children.push(extractStyles(child));
  });

  // React metadata injection
  var reactMeta = extractReactMetadata(element);
  if (reactMeta) {
    nodeData.reactComponent = reactMeta;
  }

  return nodeData;
}

// Export for use in the demo app and manual console use.
window.extractStyles = extractStyles;

// DevTools console usage \u2014 see the matching block in extractor.js for the rationale.
// $0 is the Elements-panel selection, not a picker; a silent no-op when nothing is
// selected is indistinguishable from a broken script.
if (typeof copy !== 'undefined') {
  var rosettaSelected = (typeof $0 !== 'undefined') ? $0 : null;

  if (rosettaSelected && rosettaSelected.nodeType === 1) {
    copy(JSON.stringify(extractStyles(rosettaSelected)));
    console.log(
      '%c\u2705 Rosetta (JSX): capture copied to clipboard.',
      'color:#4ec57f;font-weight:600',
      '\\nPaste it into the plugin\\'s text area, then click "Create Layers".'
    );
  } else {
    console.warn(
      '\u26A0\uFE0F Rosetta (JSX): nothing captured \u2014 no element is selected.\\n' +
      '\\n' +
      'This script has no element picker; it reads whatever the DevTools Elements\\n' +
      'panel has selected ($0).\\n' +
      '\\n' +
      '  1. Open the Elements panel and click the element you want to capture.\\n' +
      '  2. Then run:  copy(JSON.stringify(extractStyles($0)))\\n' +
      '\\n' +
      'For component metadata, select an element rendered by a React component \u2014\\n' +
      'the extractor walks up the fiber tree from whatever you pick.'
    );
  }
}`,Ke="html";function Zt(){figma.showUI(__html__,{width:400,height:450}),figma.ui.onmessage=e=>u(this,null,function*(){if(e.type==="set-mode"){Ke=e.mode||"html";return}if(e.type==="draw-json"){let t=e.mode||Ke;try{let i=JSON.parse(e.jsonStr),n=t==="jsx"&&i.reactComponent?yield $t(i):yield U(i);figma.ui.postMessage({type:"processing-complete",result:n}),setTimeout(()=>figma.closePlugin(),3e3)}catch(i){let n=i instanceof Error?i.message:"Unknown parsing error";p.reportError("validation",`JSON parsing failed: ${n}`);let r={success:!1,nodesCreated:0,errorCount:1};figma.ui.postMessage({type:"processing-complete",result:r})}}else if(e.type==="show-extractor"){let i=(e.mode||Ke)==="jsx"?Wn:Un;figma.ui.postMessage({type:"extractor-code",code:i})}})}var _n=!1,Bn={};_n?U(Bn).then(e=>{console.log("Debug processing result:",e),figma.closePlugin()}):Zt();})();
