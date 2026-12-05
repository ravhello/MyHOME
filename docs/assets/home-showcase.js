/* The browser and video share this illustrated room and replay. */
(() => {
    "use strict";

    const width = 1280, height = 720, fps = 20, duration = 10.6;
    const c = { bg:"#101b25", panel:"#182b3c", deep:"#122230", line:"#395368",
        ink:"#eef4fa", dim:"#b8cbd8", mint:"#85dec5", warm:"#f0c48e", blue:"#91bff8" };
    const ids = ["scene","temperature","audio"];
    const schedule = [1.35, 4.12, 6.72];
    const motionLength = [1.42, 1.06, 1.19];
    const clamp = (n) => Math.min(1,Math.max(0,n));
    const ease = (n) => 1-(1-clamp(n))**3;
    const escape = (x) => String(x).replaceAll("&","&amp;").replaceAll("<","&lt;")
        .replaceAll(">","&gt;").replaceAll('"',"&quot;");

    function text(x,y,value,size,fill=c.ink,weight=550,anchor="start") {
        return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}"
            text-anchor="${anchor}">${escape(value)}</text>`;
    }
    function rect(x,y,w,h,fill,rx=0,stroke="none",opacity=1) {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"
            stroke="${stroke}" opacity="${opacity}"/>`;
    }
    function ellipse(x,y,rx,ry,fill,opacity=1) {
        return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
    }
    function transform(x,y,body,scale=1) {
        return `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
    }

    const defs = `<defs>
        <clipPath id="room-clip"><rect width="714" height="337" rx="14"/></clipPath>
        <clipPath id="glass-clip"><rect x="183" y="24" width="344" height="176" rx="5"/></clipPath>
        <linearGradient id="wall" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#455664"/><stop offset="1" stop-color="#1b2c3b"/></linearGradient>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#335375"/><stop offset="1" stop-color="#a1b3c9"/></linearGradient>
        <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#514b4c"/><stop offset="1" stop-color="#29333e"/></linearGradient>
        <linearGradient id="sofa" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#87979b"/><stop offset="1" stop-color="#465b65"/></linearGradient>
        <linearGradient id="seats" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#82949d"/><stop offset="1" stop-color="#536977"/></linearGradient>
        <linearGradient id="table" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#af836a"/><stop offset="1" stop-color="#664c48"/></linearGradient>
        <linearGradient id="shutter" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#506673"/><stop offset="1" stop-color="#314250"/></linearGradient>
        <pattern id="slats" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 9h12" stroke="#1c2a35" stroke-width="2"/><path d="M0 1h12" stroke="#a9b5b7" opacity=".27"/></pattern>
        <radialGradient id="warmth"><stop stop-color="#ffce91" stop-opacity=".51"/><stop offset="1" stop-color="#ffb965" stop-opacity="0"/></radialGradient>
        <radialGradient id="room-shade" cx=".59" cy=".35"><stop offset=".48" stop-color="#10202d" stop-opacity="0"/><stop offset="1" stop-color="#10202d" stop-opacity=".88"/></radialGradient>
    </defs>`;

    function roomIllustration(progress) {
        const closed = ease(progress);
        const shutterHeight = 17 + 159 * closed;
        const lampGlow = .3 + .7 * closed;
        const buildings = [28,42,49,26,38,53,33,45,34].map((h,i) =>
            rect(186+i*39,193-h,32,h,"#617386",2,"none",.75)
        ).join("");
        const books = ["#9a735e","#829294","#c2a383","#536e84","#9e8381","#b5a18e"].map((fill,i) =>
            rect(40+i*9,99-(i%3)*5,6,30+(i%3)*5,fill,1)
        ).join("");
        return `<g clip-path="url(#room-clip)">
            ${rect(0,0,714,337,"url(#wall)")}
            <path d="M0 0h110l-6 202L0 245z" fill="#263643" opacity=".62"/>
            <path d="M714 0h-112l9 221 103 20z" fill="#253541" opacity=".47"/>
            <path d="M0 228 714 228v109H0z" fill="url(#floor)"/>
            <path d="M0 246c206-7 498-7 714 2M0 272c190-11 523-9 714 8M0 306c210-15 503-8 714 8"
                  fill="none" stroke="#172732" stroke-width="2" opacity=".5"/>

            ${rect(170,12,370,200,"#263644",11)}
            ${rect(183,24,344,176,"url(#sky)",5)}
            <g clip-path="url(#glass-clip)">${buildings}
                <path d="M183 181c63-8 116-21 186-20 62 1 101 14 158 18v21H183z" fill="#475e6d" opacity=".67"/>
                ${rect(183,24,344,shutterHeight,"url(#shutter)")}
                ${rect(183,24,344,shutterHeight,"url(#slats)")}
                ${rect(183,24+shutterHeight-4,344,6,"#263541")}
            </g>
            <path d="M355 24v175M183 113h344" stroke="#293943" stroke-width="5" opacity=".78"/>
            <path d="M172 208h366" stroke="#687983" stroke-width="6" stroke-linecap="round"/>

            ${ellipse(619,165,146,156,"url(#warmth)",lampGlow*.71)}
            ${ellipse(604,245,122,52,"url(#warmth)",lampGlow*.75)}
            ${rect(28,66,79,123,"#243642",6,"#526472")}
            <path d="M30 131h75m-75 35h75" stroke="#63737b" stroke-width="3"/>
            ${books}
            ${rect(40,145,35,7,"#947b69",1)}
            ${rect(55,154,40,8,"#717f8e",1)}
            ${ellipse(357,321,242,36,"#1b2b34",.7)}
            ${ellipse(352,322,191,27,"#726f72",.58)}
            ${ellipse(339,323,152,22,"#8a8180",.47)}
            ${ellipse(350,294,239,17,"#14232d",.86)}
            <path d="M150 274v20m401-20v20" stroke="#252934" stroke-width="9" stroke-linecap="round"/>
            ${rect(141,185,434,100,"url(#sofa)",22)}
            ${rect(162,186,131,75,"url(#seats)",15)}
            ${rect(297,186,130,75,"url(#seats)",15)}
            ${rect(430,186,121,75,"url(#seats)",15)}
            ${rect(140,224,40,53,"#6b7b82",15)}
            ${rect(540,224,37,53,"#63737a",15)}
            ${rect(183,247,351,26,"#71838b",9)}
            <path d="M187 266h343" stroke="#52636c" opacity=".66"/>
            <path d="M205 212c13-9 30-7 42 3l-5 25h-44z" fill="#a58583"/>
            <path d="M470 213c11-10 27-9 42 1l8 24h-52z" fill="#caa988"/>

            ${ellipse(359,323,123,17,"#263037",.67)}
            <path d="M286 291l-7 34m156-34 7 34" stroke="#423537" stroke-width="5" stroke-linecap="round"/>
            ${ellipse(360,288,94,15,"url(#table)")}
            ${rect(319,277,43,9,"#d1b294",2)}
            ${rect(324,273,38,6,"#636f7c",2)}
            ${rect(390,270,14,12,"#e5d6c3",3)}
            <path d="M404 273c8-1 8 7 0 7" fill="none" stroke="#e5d6c3" stroke-width="2"/>
            ${ellipse(627,282,29,7,"#24313a",.8)}
            <path d="M626 156v119" stroke="#a98772" stroke-width="5"/>
            <path d="M603 137h48l13 37h-74z" fill="#caa787"/>
            <path d="M591 173h72" stroke="#ffe0aa" stroke-width="4" opacity="${lampGlow.toFixed(2)}"/>
            ${ellipse(626,175,54,30,"url(#warmth)",lampGlow)}
            ${rect(0,0,714,337,"url(#room-shade)",14,"none",.46+closed*.34)}
        </g>`;
    }

    function compare(step,progress) {
        return progress>=.86 ? step.display_after : step.display_before;
    }
    function tidyTemp(value) { return value.replace(/\.0(?=\s*°C)/,""); }
    function serviceName(step) { return step.service.replace(/^myhome\./,""); }
    function pulse(x,y,progress) {
        if (progress<=0 || progress>=.58) return "";
        const phase=progress/.58;
        return `<circle cx="${x}" cy="${y}" r="${(7+phase*24).toFixed(2)}"
            fill="none" stroke="${c.warm}" stroke-width="2.8" opacity="${((1-phase)*.86).toFixed(2)}"/>`;
    }
    function button(id,x,y,w,label,progress,active) {
        const filled=progress>=.86;
        const stroke=active ? c.warm : c.line;
        return `<g data-action="${id}">
            ${rect(x,y,w,42,filled?"#22443f":"#233749",9,stroke)}
            ${text(x+w/2,y+27,label,16,filled?c.mint:c.ink,700,"middle")}
            ${active?pulse(x+w/2,y+21,progress):""}
        </g>`;
    }
    function roomCard(step,progress,active) {
        const requested=progress>0;
        return rect(0,0,748,540,c.panel,19,active?c.warm:c.line)
            +text(20,33,"Reading room",19,c.ink,740)
            +text(727,32,"Illustrative room response",14,c.dim,570,"end")
            +transform(17,52,roomIllustration(progress))
            +text(22,427,"Reading scene",24,c.ink,750)
            +text(22,457,requested?"Scene requested":"Scene ready",17,requested?c.mint:c.dim,610)
            +button("scene",430,416,296,requested?"Scene requested":"Activate reading scene",progress,active)
            +text(22,513,serviceName(step)+" · WHO "+step.who,15,c.dim,570);
    }
    function temperatureCard(step,progress,active) {
        const value=tidyTemp(compare(step,progress));
        const target=tidyTemp(step.display_after);
        return rect(0,0,455,253,c.panel,18,active?c.warm:c.line)
            +text(21,34,"Climate",21,c.ink,745)
            +text(21,70,"Heating target",16,c.dim,620)
            +text(20,132,value,50,c.ink,770)
            +rect(21,153,410,7,"#30495e",3)
            +rect(21,153,137+92*ease(progress),7,c.blue,3)
            +button("temperature",21,175,410,progress>=.86?"Target "+target:"Set target to "+target,progress,active)
            +text(21,239,serviceName(step)+" · WHO "+step.who,15,c.dim,570);
    }
    function audioCard(step,progress,active) {
        const before=Number(step.state_before), after=Number(step.state_after);
        const value=compare(step,progress);
        const count=Math.round(before+(after-before)*ease(progress));
        const level=Array.from({length:32},(_,index)=>
            rect(21+index*12.7,140,9,16,index<count?c.mint:"#334c5d",3)
        ).join("");
        return rect(0,0,455,264,c.panel,18,active?c.warm:c.line)
            +text(21,33,"Audio",21,c.ink,745)
            +text(21,70,"Radio playing · Volume",16,c.dim,620)
            +text(20,123,value,43,c.ink,760)
            +level
            +button("audio",21,177,410,progress>=.86?"Volume "+step.display_after:"Set volume to "+step.display_after,progress,active)
            +text(21,248,serviceName(step)+" · WHO "+step.who,15,c.dim,570);
    }

    function stateLine(fixture,progress,focus) {
        if (!focus) return "Choose a control to start the reading routine.";
        const step=fixture.steps.find(item=>item.id===focus);
        if (progress[focus]<.86) return "Simulated command · "+step.service+" / "+step.method;
        if (focus==="scene") return "Scene requested · illustrated shutters and lighting";
        if (focus==="temperature") return "Simulated heating target · "+tidyTemp(step.display_after);
        return "Simulated radio volume · "+step.display_after;
    }

    function dashboardSvg(fixture,progress,focus=null,mobile=false) {
        const [scene,temp,audio]=fixture.steps;
        const title=stateLine(fixture,progress,focus);
        const w=mobile?535:width, h=mobile?1108:height;
        const content=mobile
            ? transform(15,100,roomCard(scene,progress.scene,focus==="scene"),.675)
                +transform(15,481,temperatureCard(temp,progress.temperature,focus==="temperature"),1.11)
                +transform(15,778,audioCard(audio,progress.audio,focus==="audio"),1.11)
            : transform(27,98,roomCard(scene,progress.scene,focus==="scene"))
                +transform(798,98,temperatureCard(temp,progress.temperature,focus==="temperature"))
                +transform(798,374,audioCard(audio,progress.audio,focus==="audio"));
        const footer=mobile
            ? text(16,1094,title,14,c.mint,680)
            : text(28,686,title,21,c.mint,700);
        const body=defs+rect(0,0,w,h,c.bg)
            +text(mobile?15:27,mobile?32:42,"MyHOME for Home Assistant",mobile?22:31,c.ink,770)
            +text(mobile?16:28,mobile?58:72,"BTicino controls via OpenWebNet",mobile?14:18,c.dim,610)
            +text(mobile?16:1253,mobile?80:47,"Offline simulation",mobile?14:17,c.mint,700,mobile?"start":"end")
            +content+footer;
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"
            role="img" aria-label="${escape(title)}"><title>MyHOME reading room</title>
            <g font-family="system-ui, Segoe UI, sans-serif">${body}</g></svg>`;
    }

    function filmFrame(fixture,seconds) {
        const progress={};
        let focus=null;
        ids.forEach((id,index)=>{
            progress[id]=clamp((seconds-schedule[index])/motionLength[index]);
            if (progress[id]>0) focus=id;
        });
        return dashboardSvg(fixture,progress,focus);
    }

    function validateFixture(fixture) {
        if (fixture.schema_version!==1 || fixture.simulation!==true
            || fixture.steps?.map(step=>step.id).join(",")!==ids.join(",")) {
            throw new Error("Unsupported replay data.");
        }
        return fixture;
    }

    function initialise(fixture) {
        const byId=(id)=>document.getElementById(id);
        const visual=byId("showcase-visual"), output=byId("showcase-output"), run=byId("run-routine");
        const controls=[...document.querySelectorAll("button[data-control]")];
        const small=window.matchMedia("(max-width: 620px)");
        const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
        const progress={scene:0,temperature:0,audio:0};
        let focus=null, animation=null, busy=false;

        function draw() { visual.innerHTML=dashboardSvg(fixture,progress,focus,small.matches); }
        function buttonState() {
            run.disabled=busy;
            controls.forEach(button=>{ button.disabled=busy || progress[button.dataset.control]===1; });
        }
        function apply(id,done) {
            focus=id;
            output.textContent=stateLine(fixture,progress,focus);
            let start;
            function tick(now) {
                if (start===undefined) start=now;
                progress[id]=reduced.matches?1:clamp((now-start)/930);
                draw();
                if (progress[id]<1) animation=window.requestAnimationFrame(tick);
                else {
                    animation=null;
                    output.textContent=stateLine(fixture,progress,focus);
                    done();
                }
            }
            if (reduced.matches) tick(0);
            else animation=window.requestAnimationFrame(tick);
        }
        function unlock() {
            busy=false;
            buttonState();
        }
        function one(id) {
            if (busy || !ids.includes(id) || progress[id]===1) return;
            busy=true;
            buttonState();
            apply(id,unlock);
        }

        controls.forEach(button=>button.addEventListener("click",()=>one(button.dataset.control)));
        visual.addEventListener("click",event=>one(event.target.closest("[data-action]")?.dataset.action));
        run.addEventListener("click",()=>{
            if (busy) return;
            ids.forEach(id=>{progress[id]=0;});
            focus=null;
            busy=true;
            buttonState();
            draw();
            let index=0;
            function next() {
                if (index===ids.length) {
                    run.textContent="Replay routine";
                    unlock();
                } else apply(ids[index++],next);
            }
            next();
        });
        small.addEventListener("change",draw);
        document.addEventListener("visibilitychange",()=>{
            if (document.hidden && animation!==null) {
                window.cancelAnimationFrame(animation);
                animation=null;
                unlock();
            }
        });

        const details=byId("command-details");
        fixture.steps.forEach(step=>{
            const row=document.createElement("div");
            const label=document.createElement("dt");
            const value=document.createElement("dd");
            const code=document.createElement("code");
            label.textContent=step.service+" / "+step.method;
            code.textContent=step.frame;
            value.append(code);
            row.append(label,value);
            details.append(row);
        });
        byId("showcase-status").hidden=true;
        byId("showcase-body").hidden=false;
        draw();
    }

    if (typeof document!=="undefined") {
        fetch(new URL("assets/home-showcase.json",document.baseURI))
            .then(response=>{
                if (!response.ok) throw new Error("Replay data unavailable.");
                return response.json();
            })
            .then(validateFixture)
            .then(initialise)
            .catch(()=>{
                document.getElementById("showcase-status").textContent=
                    "Open this page from GitHub Pages or a local static server to load the replay.";
            });
    }
    if (typeof module!=="undefined") module.exports={dashboardSvg,filmFrame,validateFixture,width,height,fps,duration};
})();
