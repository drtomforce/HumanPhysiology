// Three illustrative hours to LDL. The last close-ups use a separate
// demonstration clock because retention and uptake have no fixed schedule.
const Recording={
  show(t){this.time=t;},
  timeText(t,speed){
    if(t>=3)return "Uptake close-up · slowed "+Math.round(30/speed)+" times";
    const minutes=Math.floor(60*t);
    return Math.floor(minutes/60)+" h "+minutes%60+" min · "+(120*speed).toFixed(2)+" times faster";
  }
};
