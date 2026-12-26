import { CanvasTexture } from 'three'

// Paint the same UV regions used by the garden meshes without external artwork.
export function blooms(layout) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  const colors = ['#ffaa87','#e24b56','#ffcc93','#f6604d','#ffabc5','#f88578','#ef3957','#f24f49','#ffc0b4','#ffb5d3','#eb5898','#fff9ed','#cea7ff']
  function paint(x,y,w,h,name,i,stem,anchor=.5) {
    c.save()
    c.translate(x,y)
    c.scale(w,h)
    c.beginPath()
    c.rect(0,0,1,1)
    c.clip()
    function oval(a,b,rx,ry,angle,color) {
      c.fillStyle=color
      c.beginPath()
      c.ellipse(a,b,rx,ry,angle,0,2*Math.PI)
      c.fill()
    }
    const leafy = name.startsWith('lea')
    const cy = stem ? .27 : .5
    if(stem || leafy){
      c.strokeStyle='#669647'
      c.lineWidth=.023
      c.beginPath()
      c.moveTo(anchor,1)
      c.quadraticCurveTo(.65,.62,.5,leafy?.06:cy)
      c.stroke()
      for(let j=0;j<4;j++){
        const side=j%2 ? 1 : -1
        oval(.5+side*.17,.8-j*(leafy?.19:.105),.23,.066,side*-.62,j%2?'#78ab49':'#59833d')
      }
    }
    if(!leafy){
      c.translate(.5,cy)
      c.scale(.94,stem?.53:.94)
      for(let k=0;k<10;k++){
        c.rotate(Math.PI/5)
        const g=c.createLinearGradient(0,0,0,-.49)
        g.addColorStop(0,'#a53050')
        g.addColorStop(.6,colors[i%colors.length])
        g.addColorStop(1,'#fff0dd')
        oval(0,-.26,.103,.226,.06,g)
      }
      oval(0,0,.14,.14,0,'#934020')
      oval(0,0,.105,.105,0,'#ffca54')
    }
    c.restore()
  }
  if(layout.sprites){
    const sx=1024/layout.width,sy=1024/layout.height
    layout.sprites.forEach((s,i)=>paint(s.x*sx,s.y*sy,s.w*sx,s.h*sy,s.name,i,s.kind==='plant',s.ax))
  } else {
    Object.entries(layout).forEach(([name,item],i)=>{
      for(const r of item.day?[item.day,item.night]:[item]){
        paint(r.u0*1024,r.v0*1024,(r.u1-r.u0)*1024,(r.v1-r.v0)*1024,name,i+8,false)
      }
    })
  }
  return new CanvasTexture(canvas)
}
