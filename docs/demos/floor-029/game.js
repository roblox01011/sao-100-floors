// Game logic: NPC dialogue, quest chain (flag_rules), field combat with sword-skill frame data, economy/save.
import * as THREE from 'three';
import { makeFigure } from './world-assets.js';
import { loadSave, persistSave } from './world-data.js';
export class Game{
  constructor(engine,F,audio,ui){ this.e=engine; this.F=F; this.audio=audio; this.ui=ui;
    this.save=Object.assign({col:F.startCol,hp:F.playerHp,flags:{},questStep:0,items:[]},loadSave());
    this.npcs=F.npcs.map(n=>{ const m=makeFigure(n.color); m.position.set(n.x,0,n.z); engine.scene.add(m); return {...n,mesh:m}; });
    this.mobs=F.mobs.map(m=>{ const mesh=makeFigure(m.color,m.h||1.6); mesh.position.set(m.x,0,m.z); engine.scene.add(mesh);
      return {...m,mesh,hp:m.hp,maxHp:m.hp,alive:true,atkT:0}; });
    this.near=null; this.atkCd=0;
    addEventListener('keydown',e=>{ if(e.code==='KeyE')this.interact(); if(e.code==='KeyJ'||e.code==='Space')this.attack(); });
    document.getElementById('btn-attack')?.addEventListener('click',()=>this.attack());
    document.getElementById('btn-interact')?.addEventListener('click',()=>this.interact());
    this.refreshHud();
  }
  persist(){ persistSave(this.save); }
  refreshHud(){ this.ui.hud(this.save,this.F.questChain[Math.min(this.save.questStep,this.F.questChain.length-1)]); }
  toast(m){ this.ui.toast(m); }
  step(dt){
    const p=this.e.player.position; this.near=null;
    for(const n of this.npcs){ n.mesh.rotation.y+=dt*.3;
      if(Math.hypot(p.x-n.x,p.z-n.z)<4.2) this.near={kind:'npc',ref:n,label:`E 對話：${n.name}`}; }
    for(const m of this.mobs){ if(!m.alive)continue;
      const d=Math.hypot(p.x-m.mesh.position.x,p.z-m.mesh.position.z);
      if(d<26&&d>2.2){ const s=m.speed*dt; m.mesh.position.x+=(p.x-m.mesh.position.x)/d*s; m.mesh.position.z+=(p.z-m.mesh.position.z)/d*s; m.mesh.rotation.y=Math.atan2(p.x-m.mesh.position.x,p.z-m.mesh.position.z); }
      m.atkT-=dt;
      if(d<=2.4&&m.atkT<=0){ m.atkT=1.6; this.save.hp=Math.max(1,this.save.hp-m.dmg); this.audio.hit(); this.toast(`${m.name} 命中！HP -${m.dmg}`); this.refreshHud(); this.persist(); }
      if(d<4.2&&!this.near) this.near={kind:'mob',ref:m,label:`J 攻擊：${m.name}（HP ${Math.ceil(m.hp)}/${m.maxHp}）`};
    }
    const gate=this.F.bossGate;
    if(Math.hypot(p.x-gate.x,p.z-gate.z)<5) this.near={kind:'boss',label:'E 進入 Boss 廳：'+this.F.boss.name};
    this.ui.prompt(this.near?this.near.label:'');
    this.atkCd-=dt;
  }
  interact(){ if(!this.near)return;
    if(this.near.kind==='boss'){ location.href='boss.html'+location.search; return; }
    if(this.near.kind==='npc'){ const n=this.near.ref; const step=this.F.questChain[this.save.questStep];
      let text=n.lines.join('\n');
      if(step&&step.npc===n.id){ text+='\n\n【任務】'+step.text; this.advance(step); }
      this.ui.dialog(n.name+'（'+n.role+'）',text); }
  }
  advance(step){ for(const f of step.flags||[]) this.save.flags[f]=true;
    if(step.rewardCol){ this.save.col+=step.rewardCol; this.toast(`任務完成 +${step.rewardCol} Col`); }
    this.save.questStep=Math.min(this.save.questStep+1,this.F.questChain.length-1);
    this.audio.chime(true); this.persist(); this.refreshHud(); }
  attack(){ if(this.atkCd>0)return; const skill=this.F.swordSkill; this.atkCd=skill.post/1000+.25;
    const p=this.e.player.position; let hitAny=false;
    skill.hits.forEach((h,i)=>setTimeout(()=>{ for(const m of this.mobs){ if(!m.alive)continue;
      if(Math.hypot(p.x-m.mesh.position.x,p.z-m.mesh.position.z)<4.6){ hitAny=true;
        const dmg=Math.round(this.F.playerAtk*h.mult); m.hp-=dmg; this.audio.hit(); this.toast(`${skill.name} ${dmg} 傷害 → ${m.name}`);
        if(m.hp<=0){ m.alive=false; m.mesh.rotation.z=Math.PI/2; m.mesh.position.y=.4;
          this.save.col+=m.col; this.toast(`擊破 ${m.name}！+${m.col} Col`);
          const step=this.F.questChain[this.save.questStep];
          if(step&&step.kill===m.id) this.advance(step);
          this.persist(); this.refreshHud(); } } } },skill.pre+h.at)); }
}
