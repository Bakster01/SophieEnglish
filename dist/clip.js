export class Clip {
 constructor(player,onEnd=()=>{}) {this.player=player;this.onEnd=onEnd;this.end=null;this.startTime=0;this.armed=false;}
 start(start,end){this.startTime=start;this.end=end;this.armed=false;}
 cancel(){this.end=null;this.armed=false;}
 tick(){if(this.end===null)return;const time=this.player.getCurrentTime();if(!this.armed){if(time>=this.startTime-0.5&&time<this.end)this.armed=true;return;}if(time>=this.end){this.end=null;this.armed=false;this.player.pauseVideo();this.onEnd();}}
}
