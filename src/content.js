// Teaching text and sources.
export const CONF = ['Guessing', 'Fairly sure', 'Very sure'];
export const CLUES = ['The shadow of the nose', 'The eye sockets', 'Which side of the face is dark', 'The edge of the hair and shoulders'];
export const GUESS = ['Make the Ghost the brightest thing on the stage', 'Make the Ghost different from whatever is around him', 'Put the Ghost at the center and turn up the front light', 'Take every lamp off the other actors when he arrives'];
export const U = { sanders: 'https://human.libretexts.org/Bookshelves/Theater_Film_and_Storytelling/An_Introduction_to_Technical_Theatre_(Sanders)/01%3A_Chapters/1.11%3A_Lighting_Design', etc: 'https://blog.etcconnect.com/stage-lighting-design-part-5', h1: 'https://www.folger.edu/explore/shakespeares-works/hamlet/read/1/1/', h2: 'https://www.folger.edu/explore/shakespeares-works/hamlet/read/1/2/', ecd: 'https://doi.org/10.1002/j.2333-8504.2003.tb01908.x', nc: 'https://creativecommons.org/licenses/by-nc/4.0/', site: 'https://weteachwithai.com/vibe-coding/' };
export const L = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
export const HINT = {
  face: ['Which way is Horatio looking, and which lamps are on that side of him?', 'He has turned toward the Ghost. From the side box you see the cheek that faces the house. A lamp on the other side of the house, or a second lamp, can reach it.'],
  focus: ['What is right next to the Ghost from where you sit? Is it as bright as he is?', 'Focus is a ratio. You can raise the Ghost or lower everything around him, Horatio included.'],
  eyes: ['Where would a lamp have to be for the edge of a helmet to shade the eyes?', 'Steep light from above or behind catches the armor and misses the eyes. Light from the floor does the opposite.'],
  cold: ['What color is on the Ghost now? What color is in it that you do not want?', 'No color still has a lot of red and amber in it. Look at every lamp that touches him.'],
  gface: ['His helmet has a brim. Which lamps get under it?', 'Low angles get under a brim. So does a front lamp that is far away.'],
  shape: ['If two lamps hit him evenly from both sides, what happens to the shadows?', 'Light him from one side and leave the other side dimmer.'],
  sep: ['What color is on Horatio, and what color is on the Ghost?', 'Two whites are one world. Move one of them, or both, away from white.'],
  size: ['Try it with your hand and a lamp. Where does the lamp go to make a huge shadow?', 'The closer the lamp is to him, and the lower, the bigger his shadow on the wall behind.'],
  crisp: ['Which of your lamps also lands on that wall?', 'A shadow is only as dark as the other light that falls into it.'],
  watch: ['Which lamp is spilling onto the two guards?', 'A steep or low lamp aimed at Horatio alone lights less of what is behind him.'],
};
export const PRESS = 'I can’t see the Ghost. Turn everything up.';
export const RUBRIC = ['2 points: says what turning everything up would do. The ratios stay the same, so the Ghost stands out no more than before.', '2 points: offers a real alternative tied to this cue, such as lowering what competes with him, changing an angle, or changing a color'];
export const HOW = `
<h2 id="mh" tabindex="-1">How this could work as an exam</h2>
<p>Start with the claim you want to make about a student. Then ask what the student would have to do for you to believe it. This is the logic of evidence-centered design (${L('Mislevy, Almond and Lukas, 2003', U.ecd)}).</p>
<table><thead><tr><th>The claim</th><th>What the student does here</th><th>What counts as evidence</th></tr></thead><tbody>
<tr><td>Can read light</td><td>Moves a lamp until a face matches a portrait</td><td>Degrees between the student's lamp and the real one</td></tr>
<tr><td>Can design to an intention</td><td>Builds a cue with three lamps from four director's notes</td><td>Each note is measured from three seats. Any cue that meets the note earns the credit</td></tr>
<tr><td>Knows why each lamp is there</td><td>Gives every lamp a job</td><td>The page turns that lamp off and measures what is lost</td></tr>
<tr><td>Can predict what others will see</td><td>Says which notes will hold before the cue runs</td><td>Prediction against result</td></tr>
<tr><td>Can fix a problem without making another</td><td>Changes one thing in someone else's cue</td><td>The failed note passes and the others still pass</td></tr>
<tr><td>Can explain it to a director</td><td>Writes a reply</td><td>Read by the instructor with a rubric</td></tr></tbody></table>
<h3>What makes it more than a quiz</h3>
<ul><li>There is no single right answer to copy. Many cues pass, and most do not.</li><li>The exam code sets the portraits, the director's idea and the broken cue. The same code rebuilds the same exam.</li><li>No feedback until the end. Parts lock as the student moves on.</li><li>The instructor sees photographs of the student's cue, where the student sat to check it, and three questions to ask in person.</li></ul>
<h3>What this page cannot do</h3>
<ul><li>It is not secure. The model and the scoring run in the browser.</li><li>It does not know who is at the keyboard.</li><li>It cannot judge taste. A cue can meet all four notes and still be dull. That conversation belongs to people.</li><li>Its reliability as a test has not been studied.</li></ul>
<h3>What a real one needs</h3>
<ol><li>Put the version, the key and the scoring on a server.</li><li>Give it in a supervised room and connect it to the LMS.</li><li>Offer an equal alternative for students who cannot see the stage, for example a written cue critique.</li><li>Have faculty who teach lighting check the thresholds, then pilot it.</li></ol>`;
export const ABOUT = `
<h2 id="mh" tabindex="-1">About Ghost Light</h2>
<p>A faculty demo that lets you light one moment of <i>Hamlet</i> and see it from other seats. It can coach or examine. Built with AI (Claude, Anthropic) for José Antonio Bowen, ${L('weteachwithai.com', U.site)}.</p>
<h3>What is real</h3>
<p>Shakespeare's lines and scene numbers follow the Folger Shakespeare, ${L('<i>Hamlet</i> 1.1', U.h1)} and ${L('1.2', U.h2)}. The director's notes are invented.</p>
<p>The jobs of light (visibility, mood, modeling and selective focus) and the idea that the eye goes to the point of highest contrast follow Tal Sanders, ${L('<i>An Introduction to Technical Theatre</i>, chapter 1.11', U.sanders)}, Tualatin Books, ${L('CC BY-NC 4.0', U.nc)}. What each angle does to a face also follows ETC, ${L('Stage Lighting Design, Part 5', U.etc)}. No text or figures are reproduced.</p>
<h3>What is computed</h3>
<p>The stage has real dimensions. For every lamp the page works out distance, angle, beam edge, color and what is in the way, then adds up the light on the faces, the armor and the wall. Each note is a measurement from three seats. The job you give a lamp is checked by turning it off and measuring again.</p>
<h3>What is simplified</h3>
<p>The cutoffs, such as 20 percent of full light for a readable face, were chosen for this demo. They are not industry standards. No lighting designer has reviewed them. Colors are mixed from three primaries, not from the measured spectra of real gels. Lamp brightness follows the slider in a straight line. The measurements do not include light bounced off the set or the shine on the armor, though the picture shows some of both.</p>
<h3>How it was made</h3>
<p>Everything you see was written as code: the theatre, the castle, the armor and the faces. No 3D models, photographs or recordings were downloaded. The sound is synthesized. The figures are invented and do not show any real person. The typefaces are Archivo and IM Fell English, both under the SIL Open Font License.</p>
<h3>Privacy</h3><p>No tracking. No accounts. Nothing you type leaves the page. The page loads once and then needs no connection.</p>`;
