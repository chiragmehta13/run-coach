import { useState, useEffect } from "react";
import { saveLog, loadLog, getAllLogs } from "./storage.js";

const C = {
  teal:"#0F6E56",tealMid:"#1D9E75",tealLight:"#E1F5EE",
  amber:"#854F0B",amberLight:"#FAEEDA",amberMid:"#EF9F27",
  blue:"#185FA5",blueLight:"#E6F1FB",
  purple:"#534AB7",purpleLight:"#EEEDFE",
  gray:"#5F5E5A",grayLight:"#F1EFE8",grayBorder:"#E8E6E0",
  red:"#A32D2D",redLight:"#FCEBEB",
  white:"#ffffff",bg:"#FAFAF8",text:"#1a1a1a",
};

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 800);
  useEffect(() => {
    const handler = () => setW(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return w;
}

const POST_RUN_STRETCHES = {
  easy:[
    {name:"Standing calf stretch",dur:"45 sec each",how:"Wall lean, heel flat, then bend knee for deeper stretch."},
    {name:"Hip flexor lunge stretch",dur:"40 sec each",how:"Step forward into lunge, lower rear knee, push hips forward gently."},
    {name:"Standing quad stretch",dur:"30 sec each",how:"Hold ankle behind you, keep knees together, stand tall."},
    {name:"90/90 hip stretch",dur:"45 sec each",how:"Sit floor, both legs at 90°, lean forward over front leg."},
    {name:"Hamstring stretch",dur:"40 sec each",how:"Lie on back, loop towel under foot, gently straighten leg upward."},
  ],
  long:[
    {name:"Standing calf stretch",dur:"60 sec each",how:"Wall lean, heel flat, then bend knee for deeper ankle stretch."},
    {name:"Hip flexor lunge stretch",dur:"60 sec each",how:"Step forward into lunge, lower rear knee, push hips forward. Hold longer after long runs."},
    {name:"Pigeon pose (lying)",dur:"60 sec each",how:"Cross ankle over opposite knee, pull thigh toward chest, feel glute stretch."},
    {name:"90/90 hip stretch",dur:"60 sec each",how:"Sit floor, both legs at 90°, lean forward over front leg slowly."},
    {name:"Supine spinal twist",dur:"45 sec each",how:"Lie on back, hug knee to chest, let it fall across body, arm out."},
    {name:"Child's pose + reach",dur:"60 sec total",how:"Kneel, arms forward, walk hands right 30s then left 30s."},
  ],
  tempo:[
    {name:"Standing calf stretch",dur:"60 sec each",how:"Wall lean — calves take a beating in tempo runs."},
    {name:"Hip flexor lunge stretch",dur:"60 sec each",how:"Critical after high-intensity work — hip flexors seize up fast."},
    {name:"Quad stretch",dur:"45 sec each",how:"Hold ankle behind, squeeze glute of standing leg."},
    {name:"Hamstring stretch",dur:"45 sec each",how:"Loop towel under foot, straighten leg, hold without bouncing."},
    {name:"Pigeon pose (lying)",dur:"60 sec each",how:"Full glute release after the hard effort."},
    {name:"Thoracic rotation",dur:"10 reps each",how:"Seated, arms crossed, rotate slowly from mid-back."},
  ],
  strides:[
    {name:"Calf + ankle stretch",dur:"40 sec each",how:"Wall lean, then gentle ankle circles."},
    {name:"Hip flexor lunge stretch",dur:"40 sec each",how:"Quick hip flexor release after fast foot turnover."},
    {name:"Standing quad stretch",dur:"30 sec each",how:"Hold ankle, keep knees level."},
    {name:"Glute stretch (lying)",dur:"40 sec each",how:"Cross ankle over knee, pull thigh in."},
  ],
  race:[
    {name:"Standing calf stretch",dur:"2 min each",how:"Take your time — you just ran 10K. Calves need this most."},
    {name:"Hip flexor lunge stretch",dur:"90 sec each",how:"Full release after race effort."},
    {name:"Pigeon pose (lying)",dur:"90 sec each",how:"Deep glute release."},
    {name:"Supine spinal twist",dur:"60 sec each",how:"Full spine decompression after race."},
    {name:"90/90 hip stretch",dur:"90 sec each",how:"Complete hip reset."},
    {name:"Child's pose + reach",dur:"2 min",how:"Full lower back and lat recovery."},
  ],
};
function getStretches(type){
  const t=(type||"").toLowerCase();
  if(t.includes("race")||t.includes("10k"))return POST_RUN_STRETCHES.race;
  if(t.includes("long"))return POST_RUN_STRETCHES.long;
  if(t.includes("tempo"))return POST_RUN_STRETCHES.tempo;
  if(t.includes("stride"))return POST_RUN_STRETCHES.strides;
  return POST_RUN_STRETCHES.easy;
}

const PHASES=[
  {id:1,label:"Phase 1",title:"Aerobic Base",weeks:"1–4",color:C.teal,light:C.tealLight,cadence:"150–155 spm",hr:"< 135 bpm",rule:"Zone 2 only. HR crosses 135 → walk immediately. No exceptions."},
  {id:2,label:"Phase 2",title:"Build Distance",weeks:"5–8",color:C.blue,light:C.blueLight,cadence:"158–163 spm",hr:"130–140 bpm",rule:"Add strides. Long run reaches 6 km. Cadence becoming natural."},
  {id:3,label:"Phase 3",title:"10K Specific",weeks:"9–12",color:C.purple,light:C.purpleLight,cadence:"165–170+ spm",hr:"135–148 bpm",rule:"Tempo runs introduced. Long run reaches 9–10 km. Taper week 12."},
];
const BADGE={
  run:{bg:C.tealLight,text:C.teal,label:"RUN"},
  home:{bg:C.amberLight,text:C.amber,label:"HOME"},
  rest:{bg:C.grayLight,text:C.gray,label:"REST"},
};

const W=[
  {phase:1,week:1,meta:"~10 km total",days:[
    {d:"Mon",type:"Easy run/walk",badge:"run",runType:"easy",duration:"25 min",hr:"< 135 bpm",cadence:"150 spm",notes:"Start 6:00 AM sharp. Walk any time HR crosses 135. Light, quick feet.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · Ankle bounces 2×20 sec"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power + hip mobility",sets:"Wall sit 2×20s · Squat 2×8 · Rev lunge 2×6 each · Hip flexor 40s each · Calf raise 2×12"},
    {d:"Wed",type:"Easy run/walk",badge:"run",runType:"easy",duration:"25 min",hr:"< 135 bpm",cadence:"150 spm",notes:"Same as Monday. If tired, walk the whole thing — still counts.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · Ankle bounces 2×20 sec"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 2×12 · Dead bug 2×6 each · Bird dog 2×6 each · Plank 2×20s · SL glute bridge 2×8 each"},
    {d:"Fri",type:"Rest / walk",badge:"rest",notes:"10–15 min easy walk. No running. Let the body absorb week 1."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility + recovery",sets:"90/90 hip 60s each · Pigeon 50s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long slow run",badge:"run",runType:"long",duration:"30 min",hr:"< 130 bpm",cadence:"150 spm",notes:"Slowest run of the week. Walk breaks are fine. Keep moving for 30 min.",drills:"High knees 2×20 sec · A-skips 2×15 m · Ankle bounces 2×20 sec"},
  ]},
  {phase:1,week:2,meta:"~12 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"28 min",hr:"< 135 bpm",cadence:"152 spm",notes:"Aim for 152 cadence. Count right foot 30 sec ×4 to check mid-run.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · Fast feet 2×15 sec"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power + hip mobility",sets:"Wall sit 2×20s · Squat 2×8 · Rev lunge 2×6 each · Hip flexor 40s each · Calf raise 2×12"},
    {d:"Wed",type:"Easy run",badge:"run",runType:"easy",duration:"28 min",hr:"< 135 bpm",cadence:"152 spm",notes:"Focus on landing under hips, not in front. Imagine ground is hot.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · Fast feet 2×15 sec"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 2×12 · Dead bug 2×6 each · Bird dog 2×6 each · Plank 2×20s · SL glute bridge 2×8 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest or 10 min walk. Prepare for Sunday's long run."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility + recovery",sets:"90/90 hip 60s each · Pigeon 50s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long slow run",badge:"run",runType:"long",duration:"35 min",hr:"< 130 bpm",cadence:"150 spm",notes:"Walk breaks allowed. Keep HR under 130. This run builds your aerobic engine.",drills:"High knees 2×20 sec · A-skips 2×15 m · Ankle bounces 2×20 sec"},
  ]},
  {phase:1,week:3,meta:"~14 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"30 min",hr:"< 135 bpm",cadence:"153 spm",notes:"Notice if your natural cadence is creeping up — that's the goal.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · A-skips 2×15 m"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power — add 1 extra set",sets:"Wall sit 3×25s · Squat 3×8 · Rev lunge 3×6 each · Hip flexor 40s each · Calf raise 3×12"},
    {d:"Wed",type:"Easy run",badge:"run",runType:"easy",duration:"30 min",hr:"< 135 bpm",cadence:"153 spm",notes:"Nose breathing test — if you can't breathe through nose, you're too fast.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec · A-skips 2×15 m"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×12 · Dead bug 2×6 each · Bird dog 2×6 each · Plank 2×25s · SL glute bridge 2×8 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 50s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"38 min",hr:"< 132 bpm",cadence:"152 spm",notes:"~3.8–4 km. Push slightly less walk breaks than previous weeks.",drills:"High knees 2×20 sec · A-skips 2×15 m · Ankle bounces 2×20 sec"},
  ]},
  {phase:1,week:4,meta:"Recovery week · ~10 km",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"25 min",hr:"< 130 bpm",cadence:"155 spm",notes:"Recovery week — run slower than usual. Feel the aerobic adaptation.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec"},
    {d:"Tue",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility only — lighter week",sets:"90/90 hip 60s each · Pigeon 50s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Wed",type:"Easy run",badge:"run",runType:"easy",duration:"25 min",hr:"< 130 bpm",cadence:"155 spm",notes:"Compare HR at same pace to Week 1 — you should see improvement.",drills:"High knees 2×20 sec · Butt kicks 2×20 sec"},
    {d:"Thu",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Fri",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core — moderate effort",sets:"Glute bridge 2×12 · Dead bug 2×6 each · Bird dog 2×6 each · Plank 2×20s"},
    {d:"Sat",type:"Rest",badge:"rest",notes:"Full rest. Sleep well."},
    {d:"Sun",type:"Easy long run",badge:"run",runType:"long",duration:"30 min",hr:"< 128 bpm",cadence:"155 spm",notes:"Assess: HR vs Week 1 Sunday. If lower at same pace, Phase 1 is working.",drills:"High knees 2×20 sec · A-skips 2×15 m"},
  ]},
  {phase:2,week:5,meta:"~16 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"32 min",hr:"130–138 bpm",cadence:"158 spm",notes:"First run of Phase 2. Slight HR allowance — up to 138 now.",drills:"High knees · Butt kicks · A-skips · Fast feet — 2×20 sec each"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power circuit",sets:"Wall sit 3×30s · Squat 3×10 · Rev lunge 3×8 each · Hip flexor 40s each · Calf raise 3×12"},
    {d:"Wed",type:"Strides session",badge:"run",runType:"strides",duration:"20 min easy + strides",hr:"Easy <135, strides can spike",cadence:"158 spm easy",notes:"After 20 min easy: 6×20 sec fast (but relaxed) strides. Walk/jog 90 sec between each. Do NOT sprint — think 80% effort.",drills:"High knees · A-skips · Ankle bounces — 2×20 sec each"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×12 · Dead bug 3×6 each · Bird dog 3×6 each · Plank 3×25s · SL glute bridge 2×10 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"42 min",hr:"< 135 bpm",cadence:"158 spm",notes:"~4.5 km. First long run over 40 min — take it steady.",drills:"High knees · A-skips · Ankle bounces — 2×20 sec each"},
  ]},
  {phase:2,week:6,meta:"~18 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"35 min",hr:"130–138 bpm",cadence:"160 spm",notes:"Cadence hitting 160 — use metronome for first 5 min to calibrate.",drills:"High knees · Butt kicks · A-skips · Fast feet"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power",sets:"Wall sit 3×30s · Squat 3×10 · Rev lunge 3×8 each · Hip flexor 40s each · Calf raise 3×15"},
    {d:"Wed",type:"Strides session",badge:"run",runType:"strides",duration:"22 min easy + strides",hr:"Easy <135",cadence:"160 spm easy",notes:"8×20 sec strides this week (up from 6). Focus on quick light turnover during each stride.",drills:"High knees · A-skips · Ankle bounces"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×15 · Dead bug 3×6 each · Bird dog 3×8 each · Plank 3×30s · SL glute bridge 3×10 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"48 min",hr:"< 135 bpm",cadence:"158 spm",notes:"~5 km. HR should feel more controlled now than Phase 1 long runs.",drills:"High knees · A-skips · Ankle bounces"},
  ]},
  {phase:2,week:7,meta:"~20 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"35 min",hr:"< 140 bpm",cadence:"162 spm",notes:"162 cadence — your natural stride should be shortening noticeably by now.",drills:"Full drill set: High knees · Butt kicks · A-skips · Ankle bounces · Fast feet"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power — increase intensity",sets:"Squat jumps 3×8 · Rev lunge 3×8 each · Single-leg calf raise 3×12 · Hip flexor 40s each · Lateral squat walk 3×12"},
    {d:"Wed",type:"Strides + drills",badge:"run",runType:"strides",duration:"25 min + 8×strides",hr:"Easy <135",cadence:"162 spm",notes:"Full pre-run drill set before this session. 8×20 sec strides — focus on fast cadence DURING each stride.",drills:"High knees · Butt kicks · A-skips · Ankle bounces · Fast feet — 2×each"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×15 · Dead bug 3×8 each · Bird dog 3×8 each · Plank 3×35s · SL glute bridge 3×10 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"55 min",hr:"< 135 bpm",cadence:"160 spm",notes:"~6 km milestone. First run over 50 min. Start slow, finish strong.",drills:"Full drill set before"},
  ]},
  {phase:2,week:8,meta:"Recovery · ~13 km",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"28 min",hr:"< 130 bpm",cadence:"163 spm",notes:"Recovery week — feel how different it is vs Week 5. That's your progress.",drills:"High knees · Butt kicks"},
    {d:"Tue",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility only",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Wed",type:"Easy run",badge:"run",runType:"easy",duration:"28 min",hr:"feel-based",cadence:"163 spm",notes:"Run by feel. Don't check HR obsessively. Just enjoy it.",drills:"High knees · Butt kicks"},
    {d:"Thu",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Fri",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core — light",sets:"Glute bridge 2×12 · Dead bug 2×6 each · Bird dog 2×6 each · Plank 2×25s"},
    {d:"Sat",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sun",type:"Easy long run",badge:"run",runType:"long",duration:"38 min",hr:"< 128 bpm",cadence:"163 spm",notes:"Check cadence gains vs Week 4. You should be at 163 without much effort.",drills:"High knees · A-skips"},
  ]},
  {phase:3,week:9,meta:"~22 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"35 min",hr:"< 138 bpm",cadence:"165 spm",notes:"Phase 3 starts. Tempo runs incoming this week — keep Monday easy.",drills:"Full drill set"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power",sets:"Squat jumps 3×10 · Rev lunge 3×10 each · SL calf raise 3×15 · Hip flexor 40s each · Lateral squat walk 3×15"},
    {d:"Wed",type:"Tempo run",badge:"run",runType:"tempo",duration:"30 min total",hr:"Warmup <130, tempo 145–155 bpm",cadence:"165 spm",notes:"10 min easy warmup → 15 min at Zone 3–4 (HR 145–155, comfortably hard) → 5 min easy cooldown. If HR spikes >158, back off.",drills:"Full drill set · extra A-skips before tempo portion"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×15 · Dead bug 3×8 each · Bird dog 3×8 each · Plank 3×40s · SL glute bridge 3×12 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest. Legs need it after tempo day."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"60 min",hr:"< 138 bpm",cadence:"163 spm",notes:"~6.5–7 km. First 60-min run. Start very slow — finish the full hour.",drills:"Full drill set"},
  ]},
  {phase:3,week:10,meta:"~24 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"38 min",hr:"< 138 bpm",cadence:"167 spm",notes:"167 cadence — getting very close to optimal. Check with 30-sec count.",drills:"Full drill set"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power",sets:"Squat jumps 3×10 · Rev lunge 3×10 each · SL calf raise 3×15 · Hip flexor 40s each · Lateral squat walk 3×15"},
    {d:"Wed",type:"Tempo run",badge:"run",runType:"tempo",duration:"35 min total",hr:"Warmup <130, tempo 145–155 bpm",cadence:"167 spm",notes:"10 min warmup → 20 min tempo → 5 min cooldown. 5 more minutes than last week.",drills:"Full drill set"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes",sets:"Glute bridge 3×15 · Dead bug 3×8 each · Bird dog 3×8 each · Plank 3×45s · SL glute bridge 3×12 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"65 min",hr:"< 140 bpm",cadence:"165 spm",notes:"~7.5 km. Building well. Aim for negative split — second half slightly faster.",drills:"Full drill set"},
  ]},
  {phase:3,week:11,meta:"~26 km total",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"40 min",hr:"< 140 bpm",cadence:"170 spm",notes:"First target cadence hit! 170 spm — this should feel natural now.",drills:"Full drill set"},
    {d:"Tue",type:"Home Circuit A",badge:"home",circuit:"A",focus:"Leg power — peak intensity",sets:"Squat jumps 3×12 · Rev lunge 3×12 each · SL calf raise 3×20 · Hip flexor 40s each · Lateral squat walk 3×20"},
    {d:"Wed",type:"Tempo run",badge:"run",runType:"tempo",duration:"37 min total",hr:"Warmup <130, tempo 148–158 bpm",cadence:"170 spm",notes:"10 min warmup → 22 min tempo → 5 min cooldown. Longest tempo of the plan.",drills:"Full drill set"},
    {d:"Thu",type:"Home Circuit B",badge:"home",circuit:"B",focus:"Core + glutes — peak intensity",sets:"Glute bridge 3×20 · Dead bug 3×10 each · Bird dog 3×10 each · Plank 3×50s · SL glute bridge 3×15 each"},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Sat",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Thor. rotation 10 each · Child's pose 60s each"},
    {d:"Sun",type:"Long run",badge:"run",runType:"long",duration:"70 min",hr:"< 140 bpm",cadence:"168 spm",notes:"~8.5–9 km. Longest run of the plan. You've got this. Stay Zone 2.",drills:"Full drill set"},
  ]},
  {phase:3,week:12,meta:"Taper — race week",days:[
    {d:"Mon",type:"Easy run",badge:"run",runType:"easy",duration:"30 min",hr:"< 130 bpm",cadence:"170 spm",notes:"Taper week — feel fresh. Don't try anything new. Short and easy.",drills:"High knees · Butt kicks · Ankle bounces"},
    {d:"Tue",type:"Home Circuit C",badge:"home",circuit:"C",focus:"Mobility only — no hard effort",sets:"90/90 hip 60s each · Pigeon 60s each · Calf stretch 45s each · Child's pose 60s each"},
    {d:"Wed",type:"Easy run + strides",badge:"run",runType:"strides",duration:"20 min + 4 strides",hr:"< 130, strides spike ok",cadence:"170 spm",notes:"20 min easy → 4×20 sec strides to feel sharp. Don't tire yourself out.",drills:"High knees · A-skips · Ankle bounces"},
    {d:"Thu",type:"Rest",badge:"rest",notes:"Full rest."},
    {d:"Fri",type:"Rest",badge:"rest",notes:"Full rest. Hydrate well all day. Lay out your race kit tonight."},
    {d:"Sat",type:"Rest",badge:"rest",notes:"10 min gentle shake-out walk only. Early bedtime. No new foods."},
    {d:"Sun",type:"🏁 10K Race Day",badge:"run",runType:"race",duration:"10 km race",hr:"140–150 bpm",cadence:"170+ spm",notes:"Target pace: 8'30\"–9'00\"/km. Start easy — first 2 km slower than goal pace. Pick it up km 4 onward. You've trained for this.",drills:"10 min warmup jog + full drill set before race"},
  ]},
];

const HOME_CIRCUITS={
  A:{color:C.teal,light:C.tealLight,title:"Circuit A — Leg power + hip mobility",day:"Tuesday · 25 min",
    goal:"Builds leg and hip strength that directly improves cadence and running efficiency.",
    warmup:"2 min gentle marching on the spot",
    exercises:[
      {name:"Wall sit",sets:"2 sets",reps:"20 sec hold",rest:"45 sec",steps:["Back flat on wall","Slide down until thighs parallel (or as far as comfortable)","Hold, breathe normally","Week 3–4: increase to 30 sec"]},
      {name:"Bodyweight squat",sets:"2 sets",reps:"8 reps",rest:"45 sec",steps:["Feet shoulder-width, toes slightly out","3 sec down slowly","Only as deep as comfortable","Push through heels to stand","Knees track over toes"]},
      {name:"Reverse lunge",sets:"2 sets",reps:"6 each leg",rest:"45 sec",steps:["Stand tall, step one foot back","Lower rear knee toward floor","Push through front heel to return","Alternate legs each rep"]},
      {name:"Hip flexor stretch",sets:"1 set",reps:"40 sec each",rest:"20 sec",steps:["Step forward into lunge","Lower back knee to floor","Push hips gently forward until stretch","Breathe deeply, don't bounce"]},
      {name:"Calf raises",sets:"2 sets",reps:"12 reps",rest:"30 sec",steps:["Stand near wall for balance","Rise onto toes (2 sec up)","Hold at top 1 sec","Lower slowly (2 sec down)"]},
    ]},
  B:{color:C.purple,light:C.purpleLight,title:"Circuit B — Core + glutes",day:"Thursday · 25 min",
    goal:"Strong core and glutes stop energy leaking per stride — directly lowers HR.",
    warmup:"10 slow hip circles each direction + 10 knee lifts each leg",
    exercises:[
      {name:"Glute bridge",sets:"2 sets",reps:"12 reps",rest:"40 sec",steps:["Lie on back, knees bent, feet flat","Press lower back into floor first","Drive through heels, lift hips straight","Squeeze glutes 2 sec at top","Lower slowly"]},
      {name:"Dead bug",sets:"2 sets",reps:"6 each side",rest:"40 sec",steps:["Lie on back, arms to ceiling, knees at 90°","Lower opposite arm + leg simultaneously","Key: lower back stays on floor","Return, switch sides","Move very slowly"]},
      {name:"Bird dog",sets:"2 sets",reps:"6 each side",rest:"40 sec",steps:["On hands and knees","Extend right arm + left leg back","Hold 3 sec, hips level","Return slowly, switch sides"]},
      {name:"Plank",sets:"2 sets",reps:"20 sec hold",rest:"45 sec",steps:["Forearms + knees (easier) or toes","Body straight, breathe normally","Engage belly toward spine","Week 3+: 30 sec"]},
      {name:"Single-leg glute bridge",sets:"2 sets",reps:"8 each leg",rest:"40 sec",steps:["Start in glute bridge position","Extend one leg straight","Drive through grounded heel","Keep hips level throughout"]},
    ]},
  C:{color:C.blue,light:C.blueLight,title:"Circuit C — Mobility + recovery",day:"Saturday · 20 min",
    goal:"Prevents injury and keeps joints mobile as running volume builds.",
    warmup:"None — this is the warmup-style session",
    exercises:[
      {name:"90/90 hip stretch",sets:"1 set",reps:"60 sec each",rest:"15 sec",steps:["Sit with both legs at 90°","Lean forward over front leg gently","Feel stretch deep in outer hip","Switch sides"]},
      {name:"Pigeon pose (lying)",sets:"1 set",reps:"50 sec each",rest:"15 sec",steps:["Lie on back","Cross ankle over opposite knee","Pull thigh gently toward chest","Feel stretch in glute"]},
      {name:"Calf + ankle stretch",sets:"1 set",reps:"45 sec each",rest:"10 sec",steps:["Wall lean, heel flat","Lean until calf stretches","Bend knee for deeper stretch","Slow ankle circles 10 sec"]},
      {name:"Thoracic rotation",sets:"1 set",reps:"10 each side",rest:"none",steps:["Seated, arms crossed on chest","Rotate slowly right","Hold 2 sec, then left","Move from mid-back only"]},
      {name:"Child's pose + reach",sets:"1 set",reps:"60 sec total",rest:"none",steps:["Kneel, arms forward, forehead down","Walk hands right 30 sec","Walk hands left 30 sec","Breathe deeply throughout"]},
    ]},
};

const HR_ZONES=[
  {zone:"Zone 1",bpm:"< 111",use:"Recovery walk",color:C.grayLight,text:C.gray},
  {zone:"Zone 2",bpm:"111–130",use:"Easy runs — TARGET",color:C.tealLight,text:C.teal},
  {zone:"Zone 3",bpm:"130–148",use:"Tempo effort",color:C.blueLight,text:C.blue},
  {zone:"Zone 4",bpm:"148–166",use:"Threshold — limit!",color:C.amberLight,text:C.amber},
  {zone:"Zone 5",bpm:"166+",use:"Max — avoid for now",color:C.redLight,text:C.red},
];

// ── Components ─────────────────────────────────────────────────
function Badge({type}){
  const b=BADGE[type]||BADGE.rest;
  return <span style={{display:"inline-block",padding:"1px 7px",borderRadius:20,fontSize:10,fontWeight:700,background:b.bg,color:b.text,letterSpacing:"0.3px"}}>{b.label}</span>;
}
function Pill({label,val,color}){
  return(
    <div style={{background:"white",borderRadius:8,padding:"5px 10px",border:`1px solid ${color}25`,flex:1,minWidth:0}}>
      <div style={{fontSize:9,color:C.gray,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.4px"}}>{label}</div>
      <div style={{fontSize:12,fontWeight:700,color,marginTop:1}}>{val}</div>
    </div>
  );
}

function LogModal({day,weekNum,onClose,phaseColor,existing,onSaved,isMobile}){
  const isRun=day.badge==="run";
  const isHome=day.badge==="home";
  const [form,setForm]=useState(existing||{});
  const [saved,setSaved]=useState(false);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const handleSave=async()=>{
    const key=`log-w${weekNum}-${day.d}`;
    await saveLog(key,{...form,logged:new Date().toISOString()});
    setSaved(true);
    setTimeout(()=>{onSaved&&onSaved({...form});onClose();},700);
  };
  const inp=(label,key,placeholder,type="text")=>(
    <div style={{marginBottom:10}}>
      <div style={{fontSize:11,fontWeight:600,color:C.gray,marginBottom:4}}>{label}</div>
      <input type={type} value={form[key]||""} onChange={e=>set(key,e.target.value)} placeholder={placeholder}
        style={{width:"100%",padding:"8px 10px",borderRadius:8,border:`1px solid ${C.grayBorder}`,fontSize:13,fontFamily:"inherit",background:"white",outline:"none",boxSizing:"border-box"}}/>
    </div>
  );

  const dialogStyle = isMobile
    ? {background:C.bg,borderRadius:"16px 16px 0 0",width:"100%",maxHeight:"85vh",overflowY:"auto",padding:"20px 16px 40px",boxSizing:"border-box"}
    : {background:C.bg,borderRadius:16,width:"100%",maxWidth:520,maxHeight:"90vh",overflowY:"auto",padding:"24px 24px 32px",boxSizing:"border-box",boxShadow:"0 20px 60px rgba(0,0,0,0.18)"};

  const overlayStyle = isMobile
    ? {position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:999,display:"flex",alignItems:"flex-end"}
    : {position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"};

  return(
    <div style={overlayStyle} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={dialogStyle}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div>
            <div style={{fontSize:15,fontWeight:800,color:C.text}}>{day.type}</div>
            <div style={{fontSize:11,color:C.gray}}>Week {weekNum} · {day.d}</div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:C.gray,lineHeight:1}}>×</button>
        </div>
        {isRun&&<>
          <div style={{display:"flex",gap:8,marginBottom:0}}>
            <div style={{flex:1}}>{inp("Distance (km)","dist","e.g. 2.64","number")}</div>
            <div style={{flex:1}}>{inp("Time (min:sec)","time","e.g. 25:28")}</div>
          </div>
          <div style={{display:"flex",gap:8,marginBottom:0}}>
            <div style={{flex:1}}>{inp("Avg HR (bpm)","hr","e.g. 138","number")}</div>
            <div style={{flex:1}}>{inp("Avg Pace (/km)","pace","e.g. 9:37")}</div>
          </div>
          <div style={{display:"flex",gap:8,marginBottom:0}}>
            <div style={{flex:1}}>{inp("Cadence (spm)","cadence","e.g. 158","number")}</div>
            <div style={{flex:1}}>{inp("Calories","cals","e.g. 137","number")}</div>
          </div>
        </>}
        {isHome&&day.circuit&&<>
          <div style={{fontSize:11,fontWeight:600,color:C.gray,marginBottom:8}}>Circuit {day.circuit} — sets completed</div>
          {HOME_CIRCUITS[day.circuit]?.exercises.map((ex,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <div style={{flex:1,fontSize:12,color:C.text,fontWeight:500}}>{ex.name}</div>
              <input type="number" placeholder="Sets" value={form[`ex${i}_sets`]||""} onChange={e=>set(`ex${i}_sets`,e.target.value)}
                style={{width:52,padding:"6px 8px",borderRadius:8,border:`1px solid ${C.grayBorder}`,fontSize:12,textAlign:"center",fontFamily:"inherit"}}/>
              <input type="number" placeholder="Reps" value={form[`ex${i}_reps`]||""} onChange={e=>set(`ex${i}_reps`,e.target.value)}
                style={{width:52,padding:"6px 8px",borderRadius:8,border:`1px solid ${C.grayBorder}`,fontSize:12,textAlign:"center",fontFamily:"inherit"}}/>
            </div>
          ))}
        </>}
        <div style={{marginBottom:14}}>
          <div style={{fontSize:11,fontWeight:600,color:C.gray,marginBottom:4}}>How did it feel?</div>
          <div style={{display:"flex",gap:6}}>
            {["Easy","Good","Hard","Struggled"].map(f=>(
              <button key={f} onClick={()=>set("feel",f)} style={{flex:1,padding:"7px 4px",borderRadius:8,border:"none",cursor:"pointer",background:form.feel===f?phaseColor:C.grayLight,color:form.feel===f?"white":C.gray,fontSize:11,fontWeight:600,fontFamily:"inherit"}}>{f}</button>
            ))}
          </div>
        </div>
        <div style={{marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:600,color:C.gray,marginBottom:4}}>Notes</div>
          <textarea value={form.notes||""} onChange={e=>set("notes",e.target.value)} placeholder="How was the run? HR behaviour? Anything to note..." rows={2}
            style={{width:"100%",padding:"8px 10px",borderRadius:8,border:`1px solid ${C.grayBorder}`,fontSize:12,fontFamily:"inherit",resize:"none",outline:"none",boxSizing:"border-box"}}/>
        </div>
        <button onClick={handleSave} style={{width:"100%",padding:"13px",borderRadius:10,border:"none",background:saved?C.tealMid:phaseColor,color:"white",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"background 0.2s"}}>
          {saved?"Saved ✓":"Save session"}
        </button>
      </div>
    </div>
  );
}

function DayCard({day,weekNum,phaseColor,phaseLight,isMobile}){
  const isRun=day.badge==="run";
  const isHome=day.badge==="home";
  const isRest=day.badge==="rest";
  const [logOpen,setLogOpen]=useState(false);
  const [logData,setLogData]=useState(null);
  const [showStretches,setShowStretches]=useState(false);
  useEffect(()=>{loadLog(`log-w${weekNum}-${day.d}`).then(d=>{if(d)setLogData(d);});},[weekNum,day.d]);
  const stretchList=isRun?getStretches(day.type):[];
  return(
    <div style={{background:"white",borderRadius:12,marginBottom:isMobile?10:0,border:`1px solid ${C.grayBorder}`,overflow:"hidden",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 13px 8px",borderBottom:`1px solid ${C.grayLight}`,background:isRest?C.grayLight:phaseLight}}>
        <span style={{fontSize:11,fontWeight:800,color:isRest?C.gray:phaseColor,minWidth:28}}>{day.d}</span>
        <div style={{flex:1}}><span style={{fontSize:14,fontWeight:700,color:C.text}}>{day.type}</span></div>
        <Badge type={day.badge}/>
        {logData&&<span style={{fontSize:13,color:C.teal}}>✓</span>}
      </div>
      <div style={{padding:"10px 13px",flex:1,display:"flex",flexDirection:"column"}}>
        {isRun&&<div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>
          {day.duration&&<Pill label="Duration" val={day.duration} color={phaseColor}/>}
          {day.hr&&<Pill label="HR target" val={day.hr} color={phaseColor}/>}
          {day.cadence&&<Pill label="Cadence" val={day.cadence} color={phaseColor}/>}
        </div>}
        {isHome&&day.focus&&<div style={{background:phaseLight,borderRadius:8,padding:"6px 10px",marginBottom:8,fontSize:12,color:phaseColor,fontWeight:500}}>{day.focus}</div>}
        {isHome&&day.sets&&<div style={{fontSize:11,color:C.gray,lineHeight:1.7,marginBottom:8}}>{day.sets.split("·").map((s,i)=><span key={i}>{i>0&&<span style={{color:C.grayBorder}}> · </span>}<span>{s.trim()}</span></span>)}</div>}
        {day.notes&&<div style={{fontSize:12,color:C.gray,lineHeight:1.55,marginBottom:isRun&&day.drills?8:0}}>{day.notes}</div>}
        {isRun&&day.drills&&<div style={{background:C.grayLight,borderRadius:8,padding:"6px 10px",marginBottom:8}}>
          <div style={{fontSize:10,fontWeight:700,color:C.gray,textTransform:"uppercase",letterSpacing:"0.4px",marginBottom:2}}>Pre-run drills</div>
          <div style={{fontSize:11,color:C.gray}}>{day.drills}</div>
        </div>}
        {logData&&<div style={{background:C.tealLight,borderRadius:8,padding:"7px 10px",marginBottom:8,marginTop:4}}>
          <div style={{fontSize:10,fontWeight:700,color:C.teal,textTransform:"uppercase",letterSpacing:"0.4px",marginBottom:3}}>Logged</div>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",fontSize:12,color:C.teal}}>
            {logData.dist&&<span><b>{logData.dist} km</b></span>}
            {logData.hr&&<span>HR <b>{logData.hr}</b></span>}
            {logData.cadence&&<span>Cad <b>{logData.cadence}</b></span>}
            {logData.pace&&<span>Pace <b>{logData.pace}</b></span>}
            {logData.feel&&<span>Felt: <b>{logData.feel}</b></span>}
          </div>
        </div>}
        {isRun&&stretchList.length>0&&<div style={{marginTop:6}}>
          <button onClick={()=>setShowStretches(s=>!s)} style={{background:"none",border:`1px solid ${phaseColor}40`,borderRadius:8,padding:"5px 10px",fontSize:11,color:phaseColor,fontWeight:600,cursor:"pointer",fontFamily:"inherit",width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span>Post-run stretches ({stretchList.length})</span>
            <span>{showStretches?"▲":"▼"}</span>
          </button>
          {showStretches&&<div style={{marginTop:6,background:C.grayLight,borderRadius:8,overflow:"hidden"}}>
            {stretchList.map((s,i)=>(
              <div key={i} style={{padding:"8px 12px",borderBottom:i<stretchList.length-1?`1px solid ${C.grayBorder}`:"none"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                  <span style={{fontSize:12,fontWeight:600,color:C.text}}>{s.name}</span>
                  <span style={{fontSize:11,color:phaseColor,fontWeight:600}}>{s.dur}</span>
                </div>
                <div style={{fontSize:11,color:C.gray,lineHeight:1.5}}>{s.how}</div>
              </div>
            ))}
          </div>}
        </div>}
        <div style={{flex:1}}/>
        {!isRest&&<button onClick={()=>setLogOpen(true)} style={{marginTop:8,width:"100%",padding:"8px",borderRadius:8,border:`1px solid ${phaseColor}50`,background:logData?phaseLight:"white",color:phaseColor,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
          {logData?"✓ Edit log":"+ Log this session"}
        </button>}
      </div>
      {logOpen&&<LogModal day={day} weekNum={weekNum} phaseColor={phaseColor} existing={logData} onSaved={d=>setLogData(d)} onClose={()=>setLogOpen(false)} isMobile={isMobile}/>}
    </div>
  );
}

function WeekSection({weekData,phase,isMobile}){
  const [open,setOpen]=useState(false);
  return(
    <div style={{marginBottom:10}}>
      <button onClick={()=>setOpen(o=>!o)} style={{width:"100%",padding:"11px 14px",borderRadius:open?"12px 12px 0 0":12,border:`1.5px solid ${open?phase.color:C.grayBorder}`,background:open?phase.color:phase.light,display:"flex",alignItems:"center",justifyContent:"space-between",cursor:"pointer",fontFamily:"inherit"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:14,fontWeight:800,color:open?"white":phase.color}}>Week {weekData.week}</span>
          <span style={{fontSize:11,color:open?"rgba(255,255,255,0.7)":C.gray}}>{weekData.meta}</span>
        </div>
        <div style={{display:"flex",gap:5,alignItems:"center"}}>
          {["run","home","rest"].map(t=>{const n=weekData.days.filter(d=>d.badge===t).length;if(!n)return null;return<span key={t} style={{fontSize:10,padding:"1px 6px",borderRadius:10,fontWeight:700,background:open?"rgba(255,255,255,0.2)":BADGE[t].bg,color:open?"white":BADGE[t].text}}>{n}</span>;})}
          <span style={{fontSize:12,color:open?"white":phase.color,marginLeft:2}}>{open?"▲":"▼"}</span>
        </div>
      </button>
      {open&&<div style={{border:`1.5px solid ${phase.color}`,borderTop:"none",borderRadius:"0 0 12px 12px",padding:"12px 10px 10px",background:C.bg}}>
        <div style={isMobile
          ? {}
          : {display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}
        }>
          {weekData.days.map((day,i)=><DayCard key={i} day={day} weekNum={weekData.week} phaseColor={phase.color} phaseLight={phase.light} isMobile={isMobile}/>)}
        </div>
      </div>}
    </div>
  );
}

function ExCard({ex,circColor,circLight}){
  const [open,setOpen]=useState(false);
  return(
    <div onClick={()=>setOpen(o=>!o)} style={{background:open?circLight:"white",border:`1px solid ${circColor}25`,borderRadius:10,marginBottom:8,cursor:"pointer",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px"}}>
        <div style={{width:22,height:22,borderRadius:"50%",background:circLight,border:`1.5px solid ${circColor}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:circColor,flexShrink:0}}>{open?"–":"+"}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13,fontWeight:600,color:C.text}}>{ex.name}</div>
          <div style={{fontSize:11,color:C.gray,marginTop:1}}>{ex.sets} · {ex.reps} · Rest: {ex.rest}</div>
        </div>
      </div>
      {open&&<div style={{padding:"0 12px 12px 44px"}}>
        {ex.steps.map((s,i)=><div key={i} style={{fontSize:12,color:C.gray,lineHeight:1.55,padding:"3px 0",borderTop:i>0?`1px solid ${C.grayLight}`:"none",display:"flex",gap:8}}><span style={{color:circColor,fontWeight:700,flexShrink:0}}>{i+1}.</span>{s}</div>)}
      </div>}
    </div>
  );
}

// ── Analytics Tab ───────────────────────────────────────────────
function AnalyticsTab({isMobile}){
  const [logs,setLogs]=useState({});
  useEffect(()=>{setLogs(getAllLogs());},[]);

  const runLogs=Object.entries(logs)
    .filter(([k,v])=>v.dist||v.hr||v.cadence)
    .map(([k,v])=>{
      const m=k.match(/log-w(\d+)/);
      return{...v,week:m?parseInt(m[1]):0,key:k};
    })
    .filter(l=>l.week>0)
    .sort((a,b)=>a.week-b.week);

  const totalSessions=Object.keys(logs).length;
  const runSessions=runLogs.length;
  const avgHR=runLogs.filter(l=>l.hr).length>0?Math.round(runLogs.filter(l=>l.hr).reduce((s,l)=>s+parseFloat(l.hr),0)/runLogs.filter(l=>l.hr).length):null;
  const avgCad=runLogs.filter(l=>l.cadence).length>0?Math.round(runLogs.filter(l=>l.cadence).reduce((s,l)=>s+parseFloat(l.cadence),0)/runLogs.filter(l=>l.cadence).length):null;
  const totalDist=runLogs.filter(l=>l.dist).reduce((s,l)=>s+parseFloat(l.dist||0),0).toFixed(1);

  if(totalSessions===0) return(
    <div style={{textAlign:"center",padding:"40px 20px",color:C.gray}}>
      <div style={{fontSize:32,marginBottom:12}}>📊</div>
      <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:8}}>No data yet</div>
      <div style={{fontSize:13,lineHeight:1.6}}>Log your first session in the Plan tab and your analytics will appear here.</div>
    </div>
  );

  const statsGrid = isMobile ? "1fr 1fr" : "repeat(4,1fr)";

  return(
    <div>
      <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:10}}>Your progress so far</div>
      <div style={{display:"grid",gridTemplateColumns:statsGrid,gap:8,marginBottom:16}}>
        {[
          {label:"Sessions logged",val:totalSessions,color:C.teal},
          {label:"Total km run",val:totalDist+"km",color:C.blue},
          {label:"Avg heart rate",val:avgHR?avgHR+" bpm":"–",color:avgHR&&avgHR<135?C.teal:avgHR?C.amber:C.gray},
          {label:"Avg cadence",val:avgCad?avgCad+" spm":"–",color:avgCad&&avgCad>=160?C.teal:avgCad?C.blue:C.gray},
        ].map((stat,i)=>(
          <div key={i} style={{background:"white",borderRadius:12,padding:"12px 14px",border:`1px solid ${C.grayBorder}`}}>
            <div style={{fontSize:10,color:C.gray,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.4px"}}>{stat.label}</div>
            <div style={{fontSize:20,fontWeight:800,color:stat.color,marginTop:4}}>{stat.val}</div>
          </div>
        ))}
      </div>

      {runLogs.length>0&&<>
        <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:8}}>Run-by-run log</div>
        <div style={isMobile?{}:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {runLogs.map((log,i)=>(
            <div key={i} style={{background:"white",borderRadius:10,padding:"10px 13px",marginBottom:isMobile?8:0,border:`1px solid ${C.grayBorder}`}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:12,fontWeight:700,color:C.text}}>Week {log.week}</span>
                <span style={{fontSize:11,color:C.gray}}>{log.feel||""}</span>
              </div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {log.dist&&<div style={{fontSize:11,color:C.teal}}><b>{log.dist}</b> km</div>}
                {log.time&&<div style={{fontSize:11,color:C.gray}}>{log.time}</div>}
                {log.hr&&<div style={{fontSize:11,color:parseFloat(log.hr)<135?C.teal:C.amber}}>HR <b>{log.hr}</b></div>}
                {log.cadence&&<div style={{fontSize:11,color:parseFloat(log.cadence)>=160?C.teal:C.blue}}>Cad <b>{log.cadence}</b></div>}
                {log.pace&&<div style={{fontSize:11,color:C.gray}}>Pace {log.pace}</div>}
              </div>
              {log.notes&&<div style={{fontSize:11,color:C.gray,marginTop:5,lineHeight:1.4,fontStyle:"italic"}}>"{log.notes}"</div>}
            </div>
          ))}
        </div>
      </>}

      {avgHR&&<div style={{marginTop:8,background:avgHR<135?C.tealLight:C.amberLight,borderRadius:10,padding:"10px 13px",border:`1px solid ${avgHR<135?C.teal:C.amber}30`}}>
        <div style={{fontSize:12,fontWeight:700,color:avgHR<135?C.teal:C.amber,marginBottom:3}}>HR trend</div>
        <div style={{fontSize:12,color:avgHR<135?C.teal:C.amber}}>{avgHR<135?"Great — your average HR is in Zone 2. The training is working.":avgHR<145?"Getting there — just above Zone 2. Keep slowing down on easy runs.":"Still running too hard on easy days. Walk more, run slower."}</div>
      </div>}
    </div>
  );
}

// ── Ref Tab ─────────────────────────────────────────────────────
function RefTab({isMobile}){
  return(
    <>
      <div style={isMobile?{}:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24,alignItems:"start"}}>
        <div>
          <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:8}}>Heart rate zones <span style={{fontSize:11,fontWeight:400,color:C.gray}}>(max HR ~185 bpm)</span></div>
          {HR_ZONES.map((z,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,background:z.color,borderRadius:8,padding:"8px 12px",marginBottom:6}}>
              <div style={{minWidth:50,fontSize:11,fontWeight:700,color:z.text}}>{z.zone}</div>
              <div style={{minWidth:68,fontSize:13,fontWeight:700,color:z.text}}>{z.bpm}</div>
              <div style={{fontSize:12,color:z.text}}>{z.use}</div>
            </div>
          ))}
          <div style={{height:16}}/>
          <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:8}}>Milestones</div>
          {[
            {when:"4 weeks",text:"HR drops 8–12 bpm at same pace · Cadence 155",color:C.teal,light:C.tealLight},
            {when:"8 weeks",text:"VO2 Max ~38–40 · Cadence 163 · Runs feel easier",color:C.blue,light:C.blueLight},
            {when:"12 weeks",text:"10K ready · Avg HR ~138 · Cadence 170+",color:C.purple,light:C.purpleLight},
          ].map((m,i)=>(
            <div key={i} style={{display:"flex",gap:10,alignItems:"center",background:m.light,borderRadius:8,padding:"9px 12px",marginBottom:6}}>
              <div style={{fontSize:11,fontWeight:700,color:m.color,minWidth:60}}>{m.when}</div>
              <div style={{fontSize:12,color:m.color}}>{m.text}</div>
            </div>
          ))}
        </div>
        <div>
          <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:8}}>Morning checklist</div>
          {[
            {label:"Before",color:C.teal,items:["Drink 500 ml water 30 min before","Start by 6:00 AM sharp","Set metronome to today's cadence target","5 min pre-run drills (high knees, butt kicks, A-skips)"]},
            {label:"During",color:C.blue,items:["HR crosses 135 → walk immediately","Count right foot 30 sec × 4 = cadence","Can't nose-breathe? Too fast","Feet land under hips, not in front"]},
            {label:"After",color:C.purple,items:["Complete post-run stretches","Log avg HR and cadence in the app","Hydrate 400 ml minimum","Avg HR <135 = perfect Zone 2 run ✓"]},
          ].map((sec,si)=>(
            <div key={si} style={{marginBottom:10}}>
              <div style={{fontSize:11,fontWeight:700,color:sec.color,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:5}}>{sec.label}</div>
              {sec.items.map((item,ii)=>(
                <div key={ii} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"5px 0",borderBottom:`1px solid ${C.grayLight}`,fontSize:12,color:C.gray}}>
                  <span style={{width:16,height:16,border:`1.5px solid ${sec.color}60`,borderRadius:4,flexShrink:0,marginTop:1,display:"block"}}/>
                  {item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ── App ─────────────────────────────────────────────────────────
export default function App(){
  const [tab,setTab]=useState("plan");
  const [phase,setPhase]=useState(1);
  const [circuit,setCircuit]=useState("A");
  const phaseData=PHASES.find(p=>p.id===phase);
  const weeksInPhase=W.filter(w=>w.phase===phase);
  const TABS=[{id:"plan",label:"Plan"},{id:"home",label:"Workouts"},{id:"analytics",label:"Analytics"},{id:"ref",label:"Reference"}];

  const winW = useWindowWidth();
  const isMobile = winW < 768;
  const isDesktop = !isMobile;

  return(
    <div style={{fontFamily:"'DM Sans', system-ui, sans-serif",background:C.bg,minHeight:"100vh"}}>
      {/* Header */}
      <div style={{background:phaseData.color,position:"sticky",top:0,zIndex:100}}>
        <div style={{maxWidth:1200,margin:"0 auto",padding:isMobile?"16px 16px 12px":"16px 32px 0"}}>
          <div style={{display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?10:0}}>
            <div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.6)",fontWeight:700,letterSpacing:"1px",textTransform:"uppercase"}}>Surat · 12-Week Plan</div>
              <div style={{fontSize:isMobile?18:22,fontWeight:800,color:"white",marginTop:1}}>Run Better. Heart Smarter.</div>
            </div>
            {isDesktop&&(
              <div style={{display:"flex",gap:4}}>
                {TABS.map(t=>(
                  <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"8px 18px",borderRadius:"8px 8px 0 0",border:"none",background:tab===t.id?"white":"rgba(255,255,255,0.15)",color:tab===t.id?phaseData.color:"white",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"background 0.15s"}}>{t.label}</button>
                ))}
              </div>
            )}
          </div>
          {isMobile&&(
            <div style={{display:"flex",gap:5,marginTop:10}}>
              {TABS.map(t=>(
                <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"7px 4px",borderRadius:8,border:"none",background:tab===t.id?"white":"rgba(255,255,255,0.18)",color:tab===t.id?phaseData.color:"white",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t.label}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{maxWidth:1200,margin:"0 auto",padding:isMobile?"14px 13px 50px":"24px 32px 48px"}}>

        {tab==="plan"&&(
          isDesktop ? (
            <div style={{display:"flex",gap:24,alignItems:"flex-start"}}>
              {/* Sidebar */}
              <div style={{width:220,flexShrink:0,position:"sticky",top:80}}>
                <div style={{fontSize:11,fontWeight:700,color:C.gray,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:8}}>Phase</div>
                {PHASES.map(p=>(
                  <button key={p.id} onClick={()=>setPhase(p.id)} style={{width:"100%",padding:"10px 12px",borderRadius:10,border:phase===p.id?`2px solid ${p.color}`:`1.5px solid ${C.grayBorder}`,background:phase===p.id?p.light:"white",cursor:"pointer",fontFamily:"inherit",marginBottom:6,textAlign:"left",display:"block"}}>
                    <div style={{fontSize:10,fontWeight:700,color:phase===p.id?p.color:C.gray,textTransform:"uppercase"}}>{p.label} · Wk {p.weeks}</div>
                    <div style={{fontSize:13,fontWeight:700,color:phase===p.id?p.color:C.text,marginTop:2}}>{p.title}</div>
                    <div style={{fontSize:11,color:phase===p.id?p.color:C.gray,marginTop:3,lineHeight:1.4}}>{p.rule}</div>
                    <div style={{display:"flex",gap:6,marginTop:8}}>
                      <div style={{background:"white",borderRadius:6,padding:"3px 8px",border:`1px solid ${p.color}25`,flex:1}}>
                        <div style={{fontSize:9,color:C.gray,fontWeight:600}}>Cadence</div>
                        <div style={{fontSize:11,fontWeight:700,color:p.color}}>{p.cadence}</div>
                      </div>
                      <div style={{background:"white",borderRadius:6,padding:"3px 8px",border:`1px solid ${p.color}25`,flex:1}}>
                        <div style={{fontSize:9,color:C.gray,fontWeight:600}}>HR</div>
                        <div style={{fontSize:11,fontWeight:700,color:p.color}}>{p.hr}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {/* Weeks */}
              <div style={{flex:1,minWidth:0}}>
                {weeksInPhase.map((w,i)=><WeekSection key={i} weekData={w} phase={phaseData} isMobile={false}/>)}
              </div>
            </div>
          ) : (
            <>
              <div style={{display:"flex",gap:6,marginBottom:12}}>
                {PHASES.map(p=>(
                  <button key={p.id} onClick={()=>setPhase(p.id)} style={{flex:1,padding:"9px 4px",borderRadius:10,border:phase===p.id?`2px solid ${p.color}`:`1.5px solid ${C.grayBorder}`,background:phase===p.id?p.light:"white",cursor:"pointer",fontFamily:"inherit"}}>
                    <div style={{fontSize:10,fontWeight:700,color:phase===p.id?p.color:C.gray,textTransform:"uppercase"}}>{p.label}</div>
                    <div style={{fontSize:11,fontWeight:600,color:phase===p.id?p.color:C.gray,marginTop:2}}>Wk {p.weeks}</div>
                  </button>
                ))}
              </div>
              <div style={{background:phaseData.light,borderRadius:12,padding:"11px 13px",marginBottom:14,border:`1px solid ${phaseData.color}30`}}>
                <div style={{fontSize:15,fontWeight:800,color:phaseData.color}}>{phaseData.title}</div>
                <div style={{fontSize:12,color:phaseData.color,opacity:.8,marginTop:3,lineHeight:1.5}}>{phaseData.rule}</div>
                <div style={{display:"flex",gap:8,marginTop:8}}>
                  <Pill label="Cadence" val={phaseData.cadence} color={phaseData.color}/>
                  <Pill label="HR target" val={phaseData.hr} color={phaseData.color}/>
                </div>
              </div>
              {weeksInPhase.map((w,i)=><WeekSection key={i} weekData={w} phase={phaseData} isMobile={true}/>)}
            </>
          )
        )}

        {tab==="home"&&(
          isDesktop ? (
            <div style={{display:"flex",gap:24,alignItems:"flex-start"}}>
              {/* Circuit sidebar */}
              <div style={{width:200,flexShrink:0,position:"sticky",top:80}}>
                <div style={{fontSize:11,fontWeight:700,color:C.gray,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:8}}>Circuit</div>
                {["A","B","C"].map(k=>{
                  const cc=HOME_CIRCUITS[k];
                  return(
                    <button key={k} onClick={()=>setCircuit(k)} style={{width:"100%",padding:"10px 12px",borderRadius:10,border:circuit===k?`2px solid ${cc.color}`:`1.5px solid ${C.grayBorder}`,background:circuit===k?cc.light:"white",cursor:"pointer",fontFamily:"inherit",marginBottom:6,textAlign:"left",display:"block"}}>
                      <div style={{fontSize:12,fontWeight:700,color:circuit===k?cc.color:C.text}}>Circuit {k}</div>
                      <div style={{fontSize:11,color:circuit===k?cc.color:C.gray,marginTop:2}}>{cc.day}</div>
                    </button>
                  );
                })}
              </div>
              {/* Circuit content */}
              <div style={{flex:1,minWidth:0}}>
                {(()=>{const cc=HOME_CIRCUITS[circuit];return(<>
                  <div style={{background:cc.color,borderRadius:10,padding:"14px 18px",marginBottom:12}}>
                    <div style={{fontSize:16,fontWeight:700,color:"white"}}>{cc.title}</div>
                    <div style={{fontSize:12,color:"rgba(255,255,255,0.75)",marginTop:2}}>{cc.day}</div>
                  </div>
                  <div style={{background:cc.light,borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:cc.color,lineHeight:1.6}}><b>Goal:</b> {cc.goal}<br/><b>Warmup:</b> {cc.warmup}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    {cc.exercises.map((ex,i)=><ExCard key={i} ex={ex} circColor={cc.color} circLight={cc.light}/>)}
                  </div>
                  <div style={{background:C.amberLight,borderRadius:8,padding:"10px 14px",marginTop:8,fontSize:12,color:C.amber,lineHeight:1.5,border:`1px solid ${C.amberMid}40`}}><b>Beginner:</b> In weeks 1–2, treat rep counts as ceilings. Sharp pain = stop. Soreness next day = normal.</div>
                </>);})()}
              </div>
            </div>
          ) : (
            <>
              <div style={{display:"flex",gap:6,marginBottom:12}}>
                {["A","B","C"].map(k=>{const cc=HOME_CIRCUITS[k];return(
                  <button key={k} onClick={()=>setCircuit(k)} style={{flex:1,padding:"9px 4px",borderRadius:10,border:circuit===k?`2px solid ${cc.color}`:`1.5px solid ${C.grayBorder}`,background:circuit===k?cc.light:"white",cursor:"pointer",fontFamily:"inherit"}}>
                    <div style={{fontSize:11,fontWeight:700,color:circuit===k?cc.color:C.gray}}>Circuit {k}</div>
                    <div style={{fontSize:10,color:circuit===k?cc.color:C.gray,marginTop:1}}>{cc.day.split("·")[0].trim()}</div>
                  </button>
                );})}
              </div>
              {(()=>{const cc=HOME_CIRCUITS[circuit];return(<>
                <div style={{background:cc.color,borderRadius:10,padding:"12px 14px",marginBottom:10}}>
                  <div style={{fontSize:14,fontWeight:700,color:"white"}}>{cc.title}</div>
                  <div style={{fontSize:11,color:"rgba(255,255,255,0.75)",marginTop:2}}>{cc.day}</div>
                </div>
                <div style={{background:cc.light,borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:12,color:cc.color,lineHeight:1.5}}><b>Goal:</b> {cc.goal}<br/><b>Warmup:</b> {cc.warmup}</div>
                {cc.exercises.map((ex,i)=><ExCard key={i} ex={ex} circColor={cc.color} circLight={cc.light}/>)}
                <div style={{background:C.amberLight,borderRadius:8,padding:"8px 12px",marginTop:4,fontSize:11,color:C.amber,lineHeight:1.5,border:`1px solid ${C.amberMid}40`}}><b>Beginner:</b> In weeks 1–2, treat rep counts as ceilings. Sharp pain = stop. Soreness next day = normal.</div>
              </>);})()}
            </>
          )
        )}

        {tab==="analytics"&&<AnalyticsTab isMobile={isMobile}/>}
        {tab==="ref"&&<RefTab isMobile={isMobile}/>}
      </div>
    </div>
  );
}
