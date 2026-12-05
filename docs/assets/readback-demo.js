/* Shared tablet overlay for the browser readback and the illustrated GIF. */
(() => {
    "use strict";

    const plateWidth = 1672, plateHeight = 941;
    const width = 1280, height = 720, fps = 20, duration = 6.1;
    const color = { text:"#edf7f6", muted:"#bfd2d4", mint:"#8be1cd", line:"#3e626e", dark:"#0d2634" };
    const clamp = (n) => Math.min(1,Math.max(0,n));
    const ease = (n) => 1-(1-clamp(n))**3;
    const escape = (value) => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
        .replaceAll(">","&gt;").replaceAll('"',"&quot;");

    function text(x,y,value,size,fill=color.text,weight=550,anchor="start") {
        return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}"
            text-anchor="${anchor}">${escape(value)}</text>`;
    }
    function rect(x,y,w,h,fill,rx=0,stroke="none",opacity=1) {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"
            stroke="${stroke}" opacity="${opacity}"/>`;
    }
    function graphic(w,h,description,body) {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"
            role="img" aria-label="${escape(description)}"><title>${escape(description)}</title>
            <g font-family="system-ui, Segoe UI, sans-serif">${body}</g></svg>`;
    }

    function panel(replay,state,progress,tapProgress) {
        const ready=state==="complete";
        const pending=state==="reading";
        const displayValue=ready ? replay.value_w : null;
        const alpha=ready ? ease(progress) : 1;
        const drift=ready ? (1-alpha)*18 : 0;
        const action=pending?"Reading active power…":"Read active power";
        const check=rect(1243,505,44,44,"#1c5349",12)
            +`<path d="M1254 527l8 8 15-17" fill="none" stroke="${color.mint}" stroke-width="4"
                stroke-linecap="round" stroke-linejoin="round"/>`;
        const meter = ready
            ? `<g opacity="${alpha.toFixed(3)}" transform="translate(0 ${drift.toFixed(2)})">
                ${text(771,616,displayValue,153,color.text,760)}
                ${text(965,612,"W",62,color.mint,730)}
                ${check}
                ${text(1310,535,"Reading received",25,color.text,680)}
                ${text(1244,585,"Synthetic meter response",21,color.muted,550)}
              </g>`
            : rect(771,532,354,70,pending?"#1e4652":"#286156",13,pending?color.line:color.mint)
                +text(948,577,action,25,color.text,690,"middle")
                +text(772,642,pending?"Waiting for synthetic readback":"OpenWebNet meter query",23,color.muted);
        const tap = tapProgress > 0 && tapProgress < 1
            ? `<circle cx="948" cy="567" r="${(12+28*tapProgress).toFixed(2)}" fill="none"
                stroke="${color.mint}" stroke-width="3.5" opacity="${(.83*(1-tapProgress)).toFixed(3)}"/>`
            : "";
        return rect(732,312,812,421,color.dark,16,"#456d76",.97)
            +rect(732,312,812,65,"#163744",15)
            +text(772,355,"MyHOME",28,color.text,760)
            +text(1506,353,"OpenWebNet readback",23,color.mint,700,"end")
            +text(771,453,"Active power",58,color.text,750)
            +`<path d="M772 474h730" stroke="${color.line}" stroke-width="1.5"/>`
            +meter+tap
            +`<path d="M772 666h730" stroke="${color.line}" stroke-width="1.5"/>`
            +text(771,709,replay.service+" · "+replay.request,23,color.muted,570);
    }

    function tabletOverlay(replay,state="idle",progress=1) {
        const description=state==="complete" ? replay.value_w+" watts, synthetic readback" : "Simulated power meter";
        return graphic(plateWidth,plateHeight,description,panel(replay,state,progress,0));
    }

    function renderFrame(seconds,plateUri,replay,{lockedCamera=false}={}) {
        const t=Math.max(0,Math.min(duration,seconds));
        const tapped=clamp((t-1.11)/.44);
        const state=t<1.28?"idle":t<2.08?"reading":"complete";
        const progress=clamp((t-2.08)/.55);
        const push=lockedCamera?0:ease((t-1.58)/1.08);
        const scale=width/plateWidth+.066*push;
        const body=`<g transform="translate(${(-72*push).toFixed(2)} ${(-27*push).toFixed(2)}) scale(${scale.toFixed(6)})">
              <image x="0" y="0" width="1672" height="941" href="${plateUri}"/>
              ${panel(replay,state,progress,tapped)}</g>`
            +text(446,71,"What is this lamp drawing?",46,color.text,760)
            +text(447,105,"Typed MyHOME energy readback",20,color.muted,580)
            +text(1216,45,"Offline simulation",15,color.muted,660,"end");
        return graphic(width,height,"Lamp power readback demo",rect(0,0,width,height,"#10252b")+body);
    }

    function validateReplay(replay) {
        if (replay.schema_version!==1 || replay.simulation!==true
            || replay.service!=="myhome.energy_request" || replay.request!=="active_power"
            || !Number.isFinite(replay.value_w) || replay.value_w<0
            || typeof replay.request_frame!=="string" || typeof replay.response_frame!=="string") {
            throw new Error("Unsupported replay data.");
        }
        return replay;
    }

    function setupPage(replay) {
        const byId=(id)=>document.getElementById(id);
        const overlay=byId("tablet-overlay"), reading=byId("meter-result"), button=byId("read-power");
        const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
        let timer=null;

        function render(state) {
            overlay.innerHTML=tabletOverlay(replay,state);
            reading.dataset.state=state;
            if (state==="complete") {
                reading.textContent=replay.value_w+" W · Active power";
                button.textContent="Read active power again";
            } else {
                reading.textContent=state==="reading"?"Waiting for the synthetic response…":"Ready for a synthetic readback";
                button.textContent="Read active power";
            }
        }

        function complete() {
            timer=null;
            button.disabled=false;
            render("complete");
        }

        byId("service-name").textContent=replay.service;
        byId("request-name").textContent=replay.request;
        byId("request-frame").textContent=replay.request_frame;
        byId("response-frame").textContent=replay.response_frame;
        button.disabled=false;
        render("idle");
        button.addEventListener("click",()=>{
            if (timer!==null) return;
            if (reduced.matches) {
                complete();
            } else {
                button.disabled=true;
                render("reading");
                timer=window.setTimeout(complete,550);
            }
        });
        document.addEventListener("visibilitychange",()=>{
            if (document.hidden && timer!==null) {
                window.clearTimeout(timer);
                complete();
            }
        });
    }

    if (typeof document!=="undefined") {
        fetch(new URL("readback-replay.json", document.currentScript.src))
            .then((response)=>{
                if (!response.ok) throw new Error("Replay data unavailable.");
                return response.json();
            })
            .then(validateReplay)
            .then(setupPage)
            .catch(()=>{
                document.getElementById("meter-result").textContent="Open this page from GitHub Pages or a local static server to load the replay.";
            });
    }
    if (typeof module!=="undefined") module.exports={renderFrame,tabletOverlay,validateReplay,width,height,fps,duration};
})();
