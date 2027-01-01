/* A small picture of one liver lobule from above, for the rides that visit a liver cell: portal triads at the corners, the
   central vein in the middle, one sinusoid marked. The plates are drawn once. mark(d, off) puts the gold dot d from the
   middle (the triad is at 178), off the sinusoid by an angle: a few hundredths of a turn lies in the liver cells beside it.
   Its colours are those of the lab's liver lobule. Its place and size are in ride-full.css (#lobule). */
const Lobule = label => {
  const node = document.createElement("aside"), picture = document.createElement("canvas"), base = document.createElement("canvas"), ctx = picture.getContext("2d");
  node.id = "lobule"; picture.width = base.width = 420; picture.height = base.height = 296;
  picture.setAttribute("role", "img"); picture.setAttribute("aria-label", label);
  function lobule(c){
    c.fillStyle="#331923ec";c.fillRect(0,0,420,296);
    c.fillStyle="#fcebd4";c.font="600 23px system-ui";c.fillText("LIVER LOBULE",20,34);
    c.translate(210,167);c.scale(.65,.65);
    const sector=Math.PI/3, radius=a=>178*Math.cos(Math.PI/6)/Math.cos(a%sector-sector/2);
    function circle(x,y,r,colour){
      c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<24;i++){
      const a=(i+.5)*Math.PI/12, edge=radius(a)-6;
      c.save();c.rotate(a);
      for(let r=26;r<edge-4;r+=12){
        c.fillStyle=r/edge>.66?"#d28255":r/edge>.36?"#bb655a":"#994865";
        c.fillRect(r-5,-.106*r,11,.212*r);
      }
      c.restore();
    }
    for(let i=0;i<6;i++){
      const x=178*Math.cos(i*sector+Math.PI/6),y=178*Math.sin(i*sector+Math.PI/6);
      circle(x-4,y+2,10,"#6dbcf2");circle(x+9,y-7,6,"#ff6a67");circle(x+9,y+8,5,"#b5d363");
    }
    circle(0,0,17,"#9ab7eb");
    c.rotate(Math.PI/6);c.fillStyle="#ffe7bc";c.fillRect(18,-2,148,4);
  }
  lobule(base.getContext("2d"));
  node.append(picture); document.querySelector("#ride").append(node);
  function mark(d, off = 0){
    const a = Math.PI / 6 + off;
    ctx.drawImage(base, 0, 0);
    ctx.beginPath(); ctx.arc(210 + .65 * d * Math.cos(a), 167 + .65 * d * Math.sin(a), 9, 0, 7);
    ctx.fillStyle = "#ffcb34"; ctx.fill(); ctx.strokeStyle = "white"; ctx.lineWidth = 3; ctx.stroke();
  }
  return { node, picture, mark };
};
