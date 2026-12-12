import type { ReactNode } from 'react';
import { Link } from 'react-router';

const icons = import.meta.glob<string>('../assets/help/*.gif', { eager: true, import: 'default' });
const icon = (name: string) => icons[`../assets/help/${name}.gif`];

const ITEMS: { icon: string; name: string; text: ReactNode }[] = [
  { icon: 'dirt', name: 'Dirt', text: 'Rockford can dig through the dirt. Most of the other creatures cannot move through it.' },
  { icon: 'boulder', name: 'Boulder', text: "A big rock which can easily block your way. A boulder falls down when there's empty space beneath it, so watch out when there are boulders above you; you'll lose a life when crushed! It is also possible for Rockford to move boulders by pushing them." },
  { icon: 'diamond', name: 'Diamond', text: 'Very important! To complete a cave you have to find a certain amount of diamonds.' },
  { icon: 'wall', name: 'Wall', text: 'Walls can block Rockfords path, fortunately it is possible to blast through them by exploding fireflies or butterflies.' },
  { icon: 'steel', name: 'Steel Wall', text: 'Also a wall, but an indestructable one.' },
  { icon: 'magic', name: 'Magic Wall', text: 'This very special wall that converts boulders into diamonds and vice versa. A magic wall can only be activated for a limited time.' },
  { icon: 'firefly', name: 'Firefly', text: 'This is one of your enemies. You\'ll die when you touch it, but you can also destroy the firefly by dropping a boulder on it. All the elements surrounding the firefly (except a steel wall) will be destroyed as well. You can use this to blast through a brick wall. Fireflies move in a predictable clockwise pattern along the border of empty spaces.' },
  { icon: 'butterfly', name: 'Butterfly', text: 'The other enemy. Like the firefly, the butterfly is deadly to the touch. The most important difference is that the butterfly turns to diamonds when destroyed! Butterflies move counterclockwise along the border of empty spaces.' },
  { icon: 'amoeba', name: 'Amoeba', text: 'A slimy mass, which will grow and grow. It will turn into boulders when it grows too large, but if you enclose the amoeba by boulders or walls, then it will turn into diamonds. Fireflies and butterflies are immediately destroyed when touching the amoeba.' },
  { icon: 'exit', name: 'Exit', text: 'This exit will be revealed when you have collected the required number of diamonds. Now you can enter it and you are transported to the next cave, after getting some bonus points.' },
];

export function HelpScreen() {
  return (
    <div id="boulderdash">
      <div id="header">
        <span id="description">Boulderdash Instructions...</span>
        <Link className="back" to="/">back to game</Link>
      </div>
      <div id="instructions">
        <ul>
          <li>
            <img src={icon('rockford')} alt="" />
            <b>Rockford</b>: Your hero, guide him through the caves, searching for diamonds in order to activate the exit.
            <ul id="help-keys">
              <li>Use the <b>arrow</b> keys to control Rockford.</li>
              <li>Hold <b>Space</b> with an arrow key to dig or grab without moving.</li>
              <li><b>PageUp</b> and <b>PageDown</b> to change level.</li>
              <li><b>Escape</b> to restart level.</li>
              <li>On a touch screen, hold and slide on the <b>pad</b> to move, hold <b>Grab</b> to dig or grab without moving, and tap <b>Restart</b> to restart the level.</li>
            </ul>
          </li>
          {ITEMS.map((item) => (
            <li key={item.icon}>
              <img src={icon(item.icon)} alt="" />
              <b>{item.name}</b>: {item.text}
            </li>
          ))}
        </ul>
        <Link className="back" to="/">back to game</Link>
      </div>
    </div>
  );
}
