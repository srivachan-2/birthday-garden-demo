export const BIRTHDAY_NAME = 'Friend'
export const HER_GALLERY_LINE = 'A place for the moments worth keeping.'
export const FUNNY_INTRO = 'A few outtakes for the birthday album.'
const slots = (label,count) => Array.from({length:count},(_,i)=>({src:label+' 0'+(i+1)}))
export const HER_PHOTOS = slots('Portrait',6)
export const HER_VIDEOS = slots('Clip',2)
export const FUNNY_PHOTOS = slots('Outtake',3)
export const FUNNY_VIDEOS = slots('Replay',1)
export const TRACKS = ['First light','Wildflowers','Afterglow','Starlight'].map((title,i)=>({title,number:'0'+(i+1)}))
export const demo = {
  SECRET_MESSAGE: 'You found the hidden path! Follow it through four seasons.',
  JOURNEY_CLOSING: 'One garden, four chapters.',
  SECRET_JOURNEY_STOPS: ['First bloom','Long sunny days','Golden leaves','A quiet snowfall'].map((title,i)=>({
    number:String(i+1),title,date:['Spring','Summer','Autumn','Winter'][i]
  })),
  letter: 'Dear friend,\n\nMay the year ahead bring new places to explore and good company along the way.\n\nHappy birthday!'
}
