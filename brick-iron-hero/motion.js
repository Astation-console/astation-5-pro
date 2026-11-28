/* Rigid-joint animation library for the seven minifigures. Pose angles are authored in
   degrees; the gameplay controller owns the character's world transform and physics. */
const BrickMotion = (() => {
  'use strict';
  const axes = [
    'tilt', 'bank', 'lift', 'shift', 'spine', 'twist', 'ribRoll',
    'look', 'pan', 'ear', 'hip', 'leftHip', 'rightHip',
    'leftArm', 'rightArm', 'leftOut', 'rightOut', 'leftYaw', 'rightYaw',
    'leftWrist', 'rightWrist', 'visor', 'power'
  ];
  const slot = Object.fromEntries(axes.map((name, index) => [name, index]));
  const size = axes.length, rad = Math.PI / 180;
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(hi, x));
  const smooth = x => x * x * (3 - 2 * x);
  const wrap = x => x - Math.floor(x);
  const deltaAngle = x => Math.atan2(Math.sin(x), Math.cos(x));
  const flood = (array, pose) => {
    array.fill(0);
    for (const k in pose) array[slot[k]] = pose[k];
    return array;
  };

  // Each channel has its own key spacing. Monotone cubic tangents hold planted
  // poses without overshoot and allow continuous velocity between moving keys.
  function curve(keys, loop) {
    const slopes = keys.slice(1).map(([t, v], i) => (v - keys[i][1]) / (t - keys[i][0]));
    return keys.map(([t, v], i) => {
      const before = i ? slopes[i-1] : loop ? slopes[slopes.length-1] : 0;
      const after = i < slopes.length ? slopes[i] : loop ? slopes[0] : 0;
      return [t, v, before * after > 0 ? 2 * before * after / (before + after) : 0];
    });
  }
  function clip(duration, frames, loop=false) {
    const channels = [];
    for (const name of axes) {
      const keys = frames.filter(([, pose]) => name in pose).map(([t, pose]) => [t, pose[name]]);
      if (!keys.length) continue;
      if (keys[0][0] > 0) keys.unshift([0, 0]);
      if (keys[keys.length-1][0] < 1) keys.push([1, loop ? keys[0][1] : 0]);
      channels.push([slot[name], curve(keys, loop)]);
    }
    return {duration, channels, loop};
  }
  function sample(track, t, out, weight=1) {
    t = clamp(t);
    for (const [index, keys] of track.channels) {
      let n = 1;
      while (n < keys.length-1 && t > keys[n][0]) n++;
      const a = keys[n-1], b = keys[n], span = b[0]-a[0], u = (t-a[0])/span;
      const v = (a[1]*(2*u+1)+a[2]*span*u)*(1-u)*(1-u)
              + (b[1]*(3-2*u)+b[2]*span*(u-1))*u*u;
      out[index] += weight * v;
    }
  }

  // Contact, weight acceptance, passing and toe-off are authored independently.
  // Half cycles mirror across the planted foot. Values are [stance hip, swing hip,
  // stance-side arm, other arm, shoulders yaw, shoulders bank, shift, chest, head].
  const steps = {
    tony: {
      walk:[[-25,18,19,-25,-9,2,.025,3,-2],[-15,31,24,-15,-7,4,.042,5,1],[1,14,6,-8,-1,2,.06,3,-1],[14,-15,-14,5,5,-1,.042,1,0]],
      run:[[-47,33,36,-59,-17,4,.032,13,-7],[-29,59,47,-44,-14,8,.065,19,-9],[2,40,21,-21,-3,3,.08,16,-11],[28,-32,-34,22,10,-2,.035,10,-6]]},
    yinsen: {
      walk:[[-22,13,8,-12,-4,2,.015,9,-5],[-13,26,12,-8,-2,3,.035,10,-4],[1,11,4,-4,1,1,.04,8,-4],[11,-11,-8,2,3,-1,.03,8,-6]],
      run:[[-37,24,19,-33,-8,3,.025,16,-9],[-23,44,28,-26,-7,6,.049,18,-7],[1,32,13,-14,-2,4,.06,17,-8],[20,-23,-20,14,6,-2,.035,13,-8]]},
    pepper: {
      walk:[[-27,19,16,-17,-6,3,.025,0,1],[-17,29,20,-15,-5,5,.044,2,-1],[2,13,8,-3,-1,1,.06,1,-1],[16,-18,-11,9,3,-2,.04,-1,1]],
      run:[[-45,31,27,-45,-12,4,.023,9,-5],[-27,54,35,-34,-9,6,.053,12,-6],[0,38,10,-17,-1,4,.069,10,-5],[25,-32,-27,17,8,-2,.042,7,-3]]},
    mark1: {
      walk:[[-18,13,3,-7,-10,4,.045,7,-3],[-12,24,8,-6,-8,8,.075,12,-6],[1,15,4,-3,-2,5,.09,10,-3],[11,-9,-6,2,7,0,.052,6,-4]],
      run:[[-31,20,10,-14,-15,6,.054,10,-5],[-18,34,13,-12,-13,10,.08,17,-8],[1,24,6,-7,-2,6,.09,13,-6],[16,-17,-8,7,11,-1,.04,8,-4]]},
    mark2: {
      walk:[[-24,16,9,-14,-7,3,.024,3,-1],[-16,30,14,-12,-6,5,.043,5,-4],[0,16,7,-6,-2,2,.053,4,-1],[13,-16,-8,6,4,-1,.035,2,-1]],
      run:[[-42,29,22,-44,-13,5,.03,11,-5],[-25,48,31,-36,-10,8,.053,15,-8],[1,38,14,-16,-2,4,.067,12,-6],[24,-25,-25,14,7,-1,.035,9,-5]]},
    mark3: {
      walk:[[-29,19,12,-21,-9,2,.03,1,-3],[-19,34,19,-16,-8,4,.05,4,-3],[0,18,6,-6,-1,2,.06,2,-3],[17,-18,-14,7,5,-1,.04,0,-2]],
      run:[[-49,38,32,-52,-16,5,.035,15,-9],[-30,62,42,-40,-13,7,.055,17,-10],[1,42,17,-17,-2,3,.074,13,-8],[30,-34,-30,21,10,-2,.035,10,-5]]},
    war: {
      walk:[[-23,16,7,-12,-8,4,.035,4,-2],[-15,29,11,-9,-7,7,.061,8,-5],[0,19,5,-3,-3,4,.075,6,-3],[12,-12,-7,3,5,0,.045,3,-2]],
      run:[[-38,26,16,-29,-12,5,.048,12,-6],[-22,42,21,-23,-10,9,.07,16,-8],[0,32,10,-12,-3,5,.083,14,-6],[21,-22,-15,11,8,-1,.045,9,-5]]}
  };
  function stride(data, run) {
    const frames = [];
    const timing = run ? [0,.11,.245,.385] : [0,.13,.265,.39];
    for (let side = 0; side < 2; side++) {
      data.forEach(([a,b,c,d,y,z,x,p,h], i) => {
        const sign = side ? -1 : 1;
        frames.push([timing[i] + .5*side, {
          leftHip:side ? b : a, rightHip:side ? a : b, leftArm:side ? d : c, rightArm:side ? c : d,
          twist:sign*y, hip:-sign*y*.42, ribRoll:sign*z, shift:sign*x,
          spine:p, look:h, pan:-sign*y*.56, ear:-sign*z*.45,
          lift:run ? [0,.014,.08,.045][i] : 0
        }]);
      });
    }
    frames.push([1,frames[0][1]]);
    return clip(run ? .58 : .88,frames,true);
  }
  const walkClips={}, runClips={};
  for (const [id, set] of Object.entries(steps)) {
    walkClips[id]=stride(set.walk,false);
    runClips[id]=stride(set.run,true);
  }
  const rest = {
    tony:{leftArm:-5,rightArm:-10,leftOut:4,rightOut:6,pan:4},
    yinsen:{spine:5,look:-3,leftArm:-15,rightArm:-13,leftOut:2,rightOut:3},
    pepper:{leftArm:-8,rightArm:-4,leftOut:3,rightOut:4,hip:-2,pan:-3},
    mark1:{leftArm:-9,rightArm:-13,leftOut:14,rightOut:17,spine:4,look:-3},
    mark2:{leftArm:-6,rightArm:-6,leftOut:8,rightOut:8,look:2},
    mark3:{leftArm:-7,rightArm:-10,leftOut:7,rightOut:8,look:-3},
    war:{leftArm:-12,rightArm:-17,leftOut:11,rightOut:15,spine:2,pan:-3}
  };
  const breathe = clip(3.65,[[0,{spine:0,look:0,leftArm:0,rightArm:0}],
    [.40,{spine:-1.4,look:1,leftArm:-1.5,rightArm:-2}],[.56,{spine:-1.4}],
    [.84,{spine:0,look:0,leftArm:0,rightArm:0}],[1,{}]],true);

  // Independent performance beats. Unkeyed joints remain available to locomotion.
  const takes = {};
  const take = (name, seconds, frames) => { takes[name]=clip(seconds,frames); };
  take('hair',2.5,[[.17,{pan:-11,ear:7,rightYaw:12}],[.34,{rightArm:-157,rightOut:15,rightWrist:33,look:8}],
    [.52,{rightArm:-172,rightOut:21,ear:12,rightWrist:-10}],[.69,{rightArm:-145,rightOut:27,look:-7}],[.82,{rightArm:-37,rightOut:18,ear:0}]]);
  take('survey',3.1,[[.16,{pan:-40,twist:-9}],[.38,{pan:-43,look:4}],[.56,{pan:10,look:-9,twist:4}],
    [.68,{pan:38,twist:11,rightArm:-9}],[.84,{pan:31,look:3}]]);
  take('think',3,[[.18,{leftArm:-62,leftOut:14,pan:-8}],[.32,{leftArm:-113,leftYaw:25,leftWrist:43,look:15,ear:-7,twist:-7}],
    [.61,{leftArm:-116,look:12,pan:6}],[.73,{pan:-15,ear:-11}],[.84,{leftArm:-40,look:4}]]);
  take('watch',2.7,[[.16,{leftArm:-49,pan:-18}],[.29,{leftArm:-86,leftYaw:24,leftOut:9,leftWrist:84,look:23,ear:-9}],
    [.47,{rightArm:-61,rightYaw:-27,rightWrist:45}],[.56,{rightArm:-76,look:27}],[.67,{rightArm:-50,look:19}],[.84,{leftArm:-41,pan:-6}]]);
  take('stretch',2.9,[[.17,{spine:6,leftArm:7,rightArm:8,look:8}],[.39,{leftArm:-132,rightArm:-145,leftOut:27,rightOut:24,look:-13}],
    [.55,{leftArm:-161,rightArm:-169,spine:-10,ear:9}],[.69,{ear:-8,spine:-7}],[.82,{leftArm:-60,rightArm:-48,leftOut:40,rightOut:44}]]);
  take('jacket',2.15,[[.19,{leftArm:-53,rightArm:-58,leftYaw:26,rightYaw:-25,look:19}],
    [.32,{leftArm:-76,rightArm:-80,leftWrist:50,rightWrist:-47}],[.45,{leftArm:-42,rightArm:-45,spine:-4}],
    [.61,{rightArm:-65,rightYaw:-17,pan:8}],[.77,{rightArm:-28,rightOut:13,look:-4}]]);
  take('reactor',2.7,[[.18,{look:20,ear:3,rightArm:-32}],[.34,{rightArm:-71,rightYaw:-32,rightWrist:54,spine:5}],
    [.49,{rightArm:-82,look:26}],[.58,{rightArm:-65}],[.65,{rightArm:-79}],[.78,{look:-6,pan:10,rightArm:-44}]]);
  take('gauntlet',2.6,[[.19,{rightArm:-66,rightOut:13,pan:16}],[.32,{rightArm:-101,rightYaw:-21,rightWrist:-66,look:10}],
    [.52,{rightWrist:70,rightArm:-93,ear:6}],[.71,{rightArm:-72,rightOut:21,rightWrist:5,pan:23}],[.84,{rightArm:-34}]]);
  take('calibrate',3.05,[[.13,{leftOut:15,rightOut:15,look:13}],[.25,{leftArm:-93,rightArm:-18,rightOut:21,pan:-24,leftWrist:52}],
    [.42,{leftArm:-86,pan:-19}],[.54,{rightArm:-94,leftArm:-18,pan:23,rightWrist:-60}],
    [.69,{rightArm:-84,look:9}],[.83,{rightArm:-35,leftArm:-35,look:-6}]]);
  take('visor',3.15,[[.16,{look:-6,rightArm:-92,pan:5}],[.31,{rightArm:-143,rightOut:10,visor:-79,rightWrist:28}],
    [.45,{rightArm:-39,visor:-85,pan:-17}],[.60,{pan:17,visor:-85}],[.72,{rightArm:-139,visor:-80}],
    [.80,{rightArm:-130,visor:0,look:5}],[.91,{rightArm:-29,look:0}]]);
  take('hero',2.8,[[.18,{leftOut:26,rightOut:26,spine:-6,look:-5}],[.36,{leftArm:-22,rightArm:-23,leftOut:19,rightOut:19,leftWrist:72,rightWrist:-72,look:-12,twist:8}],
    [.63,{pan:-14,look:-9,ribRoll:3}],[.78,{pan:15,twist:-6}]]);
  take('glasses',2.1,[[.18,{pan:7,rightArm:-71}],[.34,{rightArm:-144,rightYaw:-10,rightWrist:31,ear:7,look:10}],
    [.48,{rightArm:-150,look:3}],[.66,{rightArm:-72,pan:-12}],[.82,{rightArm:-30}]]);
  take('clipboard',2.8,[[.16,{leftArm:-72,leftYaw:14,look:18}],[.34,{leftArm:-88,leftWrist:43,rightArm:-72,rightYaw:-28}],
    [.46,{rightArm:-85,rightWrist:35}],[.58,{rightArm:-69,rightWrist:-24}],[.72,{rightArm:-81,rightWrist:15,look:12}]]);
  take('listen',2.25,[[.17,{ear:-13,pan:-22,spine:-3}],[.35,{leftArm:-81,leftOut:18,leftWrist:39}],
    [.48,{leftArm:-134,ear:-15,look:-5}],[.66,{pan:-34,look:4}],[.82,{leftArm:-55,ear:-5}]]);
  take('cuffs',2.5,[[.17,{rightArm:-76,rightWrist:50,pan:12,look:13}],[.35,{leftArm:-61,leftYaw:31,rightArm:-88,rightYaw:-23}],
    [.49,{rightWrist:-26,leftArm:-77}],[.61,{leftArm:-53,rightArm:-74}],[.77,{pan:-12,leftArm:-33,look:-3}]]);
  take('dustOff',2.4,[[.17,{look:14,pan:-18,rightArm:-62,rightYaw:-33}],[.34,{rightArm:-101,rightWrist:30,twist:-8}],
    [.44,{rightArm:-50}],[.58,{rightArm:-92,leftArm:-10}],[.71,{rightArm:-38,look:4}],[.85,{pan:14}]]);
  take('shoulder',2.55,[[.18,{twist:-13,leftOut:25,ear:9}],[.36,{spine:-8,leftArm:13,leftOut:35,pan:-20}],
    [.54,{twist:12,rightOut:28,ear:-8}],[.69,{rightArm:13,rightOut:35,spine:-4}],[.83,{pan:9}]]);
  take('jointTest',2.8,[[.15,{leftOut:20,rightOut:18,look:17}],[.29,{leftArm:-42,leftWrist:54,ear:-8}],
    [.44,{leftArm:-75,pan:-14}],[.53,{leftArm:-40,leftWrist:-37}],[.66,{rightArm:-64,rightWrist:48,pan:15}],[.81,{rightArm:-30,look:-3}]]);
  take('counterweight',2.7,[[.16,{shift:-.045,ribRoll:6,leftOut:22}],[.31,{spine:-5,leftArm:12,rightArm:-42,look:13}],
    [.50,{shift:.054,ribRoll:-7,rightOut:19,twist:9}],[.68,{rightArm:-21,leftArm:-30,pan:-15}],[.84,{shift:0,look:-3}]]);
  take('levelTest',2.6,[[.17,{leftOut:31,rightOut:30,look:13}],[.33,{ribRoll:10,ear:-10,leftArm:-30,rightArm:13}],
    [.51,{ribRoll:-11,ear:12,leftArm:8,rightArm:-37}],[.68,{ribRoll:4,ear:-3,leftOut:21,rightOut:20}],[.83,{look:-6}]]);
  take('scope',2.8,[[.17,{pan:18,twist:12,look:-5}],[.33,{rightArm:-102,rightOut:11,rightWrist:46,ear:10}],
    [.49,{rightArm:-129,pan:29}],[.65,{pan:-21,twist:-12,look:4}],[.82,{rightArm:-38,ear:0}]]);
  take('standby',2.55,[[.18,{leftArm:9,rightArm:12,leftOut:10,rightOut:12,spine:-3}],
    [.37,{look:15,pan:-13,twist:9}],[.61,{look:-3,pan:19,twist:-7}],[.77,{ear:5,rightArm:-15}]]);
  const library={
    tony:['hair','survey','think','watch','stretch','jacket'],
    yinsen:['glasses','clipboard','think','listen','cuffs','survey'],
    pepper:['clipboard','watch','hair','cuffs','dustOff','listen'],
    mark1:['jointTest','reactor','counterweight','shoulder','survey','hero'],
    mark2:['levelTest','gauntlet','calibrate','visor','survey','reactor'],
    mark3:['reactor','gauntlet','calibrate','visor','survey','hero'],
    war:['scope','gauntlet','shoulder','counterweight','standby','hero']
  };

  take('build',1.25,[[.16,{look:21,spine:16,leftArm:-69,rightArm:-102,leftYaw:14,rightYaw:-20}],
    [.34,{rightArm:-132,rightWrist:42,twist:12}],[.43,{rightArm:-54,twist:-10,look:25}],
    [.59,{leftArm:-105,leftWrist:-35,rightArm:-75}],[.72,{leftArm:-48,rightArm:-94,twist:9}],[.86,{rightArm:-57,look:16}]]);
  take('pickup',.86,[[.18,{look:24,spine:19,tilt:9,rightArm:-22}],
    [.39,{tilt:21,spine:24,rightArm:-37,leftArm:21,twist:13,ear:10}],[.55,{rightWrist:51,rightArm:-47,twist:11}],
    [.78,{tilt:0,spine:6,rightArm:-85,look:13}]]);
  take('terminal',1.45,[[.16,{spine:8,look:13,leftArm:-63,rightArm:-65}],
    [.33,{leftArm:-82,rightArm:-64,leftWrist:32}],[.47,{leftArm:-64,rightArm:-91,rightWrist:-36,pan:7}],
    [.59,{rightArm:-66,leftArm:-86,pan:-5}],[.74,{rightArm:-88,look:1}],[.86,{rightArm:-55,leftArm:-40}]]);
  take('talk',1.65,[[.14,{pan:8,look:5,rightArm:-54,rightOut:12}],[.31,{rightArm:-81,rightWrist:66,twist:8,look:-4}],
    [.49,{rightArm:-52,rightOut:24,ear:5}],[.67,{leftArm:-59,leftOut:15,pan:-8}],[.82,{leftArm:-34,look:6}]]);
  take('react',.96,[[.13,{look:-17,pan:-17,spine:-11,leftArm:-58,rightArm:-76,leftOut:24,rightOut:29}],
    [.26,{look:-23,ear:8,leftArm:-78,rightArm:-92}],[.52,{pan:14,spine:-3,leftArm:-36,rightArm:-44}],[.76,{look:8}]]);
  take('point',1.8,[[.17,{pan:-22,leftArm:-64,leftYaw:-13}],[.32,{leftArm:-105,leftOut:11,leftWrist:50,twist:-9}],
    [.63,{leftArm:-99,look:-4}],[.78,{pan:12,leftArm:-63}]]);
  take('nod',1.1,[[.17,{look:-7}],[.34,{look:14,spine:4}],[.52,{look:-3}],[.68,{look:8}],[.81,{look:1}]]);
  take('reach',1.2,[[.22,{pan:14,spine:7,rightArm:-68}],[.44,{rightArm:-91,rightYaw:-11,rightWrist:35,twist:12}],
    [.70,{rightWrist:70,rightArm:-87}],[.84,{rightArm:-47}]]);
  take('handoff',1.7,[[.16,{leftArm:-45,rightArm:-64,rightWrist:28}],[.34,{rightArm:-84,rightYaw:-9,pan:9}],
    [.57,{rightArm:-91,spine:7,rightWrist:69}],[.73,{rightWrist:-8,rightArm:-79}],[.88,{rightArm:-25}]]);
  take('wake',2.7,[[0,{spine:13,look:29,ear:-18,leftArm:-13,rightArm:-8}],[.22,{ear:-9,look:22}],
    [.43,{rightArm:-105,rightOut:15,pan:17,look:5}],[.64,{rightArm:-138,spine:1,look:-9}],
    [.79,{rightArm:-62,pan:-26,leftArm:-18}],[.9,{pan:-10}]]);
  take('strike',.52,[[.17,{rightArm:37,twist:-23,pan:9,leftArm:-31}],[.43,{rightArm:-100,rightWrist:46,twist:22,spine:10}],
    [.56,{rightArm:-95}],[.80,{rightArm:-27,twist:2}]]);
  take('dodge',.46,[[.18,{shift:-.05,ribRoll:12,rightArm:-38}],[.43,{tilt:18,bank:-12,shift:.07,leftHip:-19,rightHip:27,leftArm:-25,rightArm:18}],
    [.71,{tilt:9,bank:5,leftHip:12,rightHip:-18}]]);
  take('push',1.05,[[.17,{leftArm:-66,rightArm:-66,spine:-6,twist:-7}],[.36,{leftArm:-95,rightArm:-92,leftHip:-18,rightHip:17,spine:8}],
    [.64,{tilt:13,spine:11,look:-12,leftArm:-71,rightArm:-70}],[.85,{tilt:-4,spine:-5}]]);
  take('boostPulse',.8,[[.17,{leftOut:28,rightOut:32,look:11}],[.36,{leftArm:26,rightArm:25,spine:12,look:-10}],
    [.59,{leftOut:12,rightOut:15,spine:6}],[.80,{leftArm:8,rightArm:8}]]);
  take('repulsor',.65,[[.18,{rightArm:-57,rightYaw:-20,twist:-18,leftArm:-15}],[.42,{rightArm:-100,rightYaw:-5,rightWrist:90,twist:16,spine:-6}],
    [.56,{rightArm:-105,look:-6}],[.76,{rightArm:-64,twist:5}]]);
  take('pulse',.92,[[.18,{leftArm:-62,rightArm:-63,leftYaw:22,rightYaw:-22,look:18}],
    [.38,{spine:13,leftArm:-81,rightArm:-81,twist:-7}],[.53,{leftOut:49,rightOut:51,spine:-10,look:-11}],
    [.73,{leftArm:-23,rightArm:-20,leftOut:27,rightOut:26}]]);
  const abilities={tony:'build',yinsen:'handoff',pepper:'terminal',mark1:'push',mark2:'boostPulse',mark3:'repulsor',war:'pulse'};

  // Transition performances add to a travelling gait; the feet keep their phase.
  take('startWalk',.28,[[.20,{tilt:3,look:-3,twist:5,leftOut:4}],[.59,{spine:4,shift:.023}],[.82,{look:-2}]]);
  take('startRun',.38,[[.17,{tilt:-4,spine:-3,rightArm:15}],[.40,{tilt:11,spine:4,look:-9,leftArm:-15}],
    [.69,{tilt:6,leftOut:7,rightOut:5}]]);
  take('stop',.34,[[.25,{spine:-6,look:4,twist:7,rightArm:-10,leftOut:4}],[.62,{spine:3,look:-2}]]);
  take('brake',.52,[[.18,{tilt:-12,leftArm:-36,rightArm:-22,leftOut:13,rightOut:17,look:8}],
    [.40,{tilt:-14,spine:8,twist:11,look:7}],[.70,{tilt:5,spine:-4,rightArm:9}]]);
  take('turn',.4,[[.26,{twist:12,pan:18,hip:-6,ribRoll:3}],[.50,{pan:13,twist:11}],[.78,{hip:4,twist:-3}]]);
  take('jump',.48,[[0,{spine:8,look:-6}],[.18,{leftArm:-69,rightArm:-56,leftHip:-21,rightHip:16,tilt:-6}],
    [.57,{leftArm:-110,rightArm:-82,leftHip:-45,rightHip:32,spine:6}],[1,{leftArm:-63,rightArm:-49,leftHip:-29,rightHip:23,tilt:3}]]);
  takes.fall=clip(.9,[[0,{leftArm:-25,rightArm:-40,leftOut:29,rightOut:24,leftHip:-15,rightHip:22,look:15,spine:4}],
    [.50,{leftArm:-19,rightArm:-35,leftOut:34,rightOut:30,leftHip:-19,rightHip:17,look:17}],
    [1,{leftArm:-25,rightArm:-40,leftOut:29,rightOut:24,leftHip:-15,rightHip:22,look:15,spine:4}]],true);
  take('land',.48,[[0,{leftHip:-16,rightHip:12,leftArm:-47,rightArm:-35}],
    [.22,{spine:24,tilt:9,leftHip:-24,rightHip:21,leftArm:-68,rightArm:-42,leftOut:13,rightOut:9,look:8}],
    [.48,{tilt:5,spine:17,ear:5}],[.76,{spine:-3,tilt:-2,rightArm:-16}]]);
  take('prepare',.24,[[0,{}],[.4,{look:-16,spine:7,leftArm:-24,rightArm:-28}],
    [1,{tilt:7,spine:14,leftHip:-12,rightHip:14,leftArm:-50,rightArm:-48,look:-14,leftOut:14,rightOut:15}]]);
  take('ignite',.16,[[0,{tilt:7,spine:14,leftHip:-12,rightHip:14,leftArm:-50,rightArm:-48,look:-14,leftOut:14,rightOut:15}],
    [.55,{leftArm:-18,rightArm:-20,leftOut:26,rightOut:25,spine:10,power:.65}],
    [1,{tilt:-7,look:-9,leftArm:15,rightArm:13,leftOut:28,rightOut:29,leftHip:-5,rightHip:9,power:1.7}]]);
  take('liftOff',.48,[[0,{tilt:-7,look:-9,leftArm:15,rightArm:13,leftOut:28,rightOut:29,leftHip:-5,rightHip:9,power:1.7}],
    [.36,{tilt:-13,look:-9,leftArm:17,rightArm:19,leftOut:23,rightOut:24,leftHip:-23,rightHip:15,bank:-5,power:1.8}],
    [1,{tilt:-4,leftArm:6,rightArm:9,leftOut:21,rightOut:20,leftHip:-9,rightHip:6,power:.65}]]);
  function aerial(name,seconds,a,b) { takes[name]=clip(seconds,[[0,a],[.5,b],[1,a]],true); }
  aerial('hover',2.45,{tilt:-4,bank:-2,leftHip:-9,rightHip:6,leftArm:6,rightArm:9,leftOut:21,rightOut:20,look:-3,power:.63},
    {tilt:-1,bank:2,leftHip:-4,rightHip:9,leftArm:9,rightArm:4,leftOut:17,rightOut:24,look:2,power:.75});
  aerial('cruise',2.15,{tilt:37,bank:-2,leftHip:12,rightHip:-12,leftArm:20,rightArm:12,leftOut:18,rightOut:11,look:-25,power:.96},
    {tilt:41,bank:2,leftHip:6,rightHip:-7,leftArm:13,rightArm:18,leftOut:13,rightOut:16,look:-30,power:1});
  aerial('fast',1.8,{tilt:77,leftHip:2,rightHip:7,leftArm:19,rightArm:-4,look:-43,rightOut:5,leftOut:8,power:1.45},
    {tilt:79,leftHip:5,rightHip:3,leftArm:15,rightArm:-8,look:-47,rightOut:7,leftOut:6,power:1.57});
  take('accelerate',.55,[[.16,{look:-12,spine:-8,leftArm:-17,rightArm:-23}],
    [.42,{spine:12,look:-8,leftArm:19,rightArm:26,power:.42}],[.71,{spine:7,power:.24}]]);
  take('airBrake',.64,[[.19,{tilt:-21,leftArm:-48,rightArm:-37,leftOut:14,rightOut:23,leftHip:-27,rightHip:18,power:.4}],
    [.42,{tilt:-27,spine:6,leftArm:-35,rightArm:-51,leftOut:22,rightOut:19,power:.55}],[.72,{tilt:-9,power:.25}]]);
  aerial('bankTurn',1.35,{bank:19,twist:11,pan:16,leftOut:18,rightOut:-7,leftArm:-13,rightArm:11},
    {bank:25,twist:14,pan:19,leftOut:20,rightOut:-5,leftArm:-10,rightArm:16});
  aerial('climb',1.6,{tilt:-15,look:-13,leftArm:11,rightArm:14,leftHip:-8,rightHip:13,power:.36},
    {tilt:-19,look:-16,leftArm:15,rightArm:12,leftHip:-10,rightHip:7,power:.44});
  aerial('descend',1.7,{tilt:15,look:9,leftArm:-15,rightArm:-12,leftOut:11,rightOut:9,leftHip:-9},
    {tilt:18,look:13,leftArm:-10,rightArm:-13,leftOut:8,rightOut:13,leftHip:-5});
  aerial('approach',1.3,{tilt:-12,leftArm:-6,rightArm:-15,leftOut:25,rightOut:29,look:21,leftHip:-17,rightHip:8,power:.84},
    {tilt:-8,leftArm:-11,rightArm:-8,leftOut:23,rightOut:22,look:16,leftHip:-13,rightHip:5,power:.72});
  const greeting={
    mark2:clip(2.45,[[0,{bank:-5,leftOut:8,rightArm:-12}],[.23,{bank:4,rightOut:14,leftHip:-6}],[.46,{bank:-2,leftOut:4,rightArm:8}],
      [.72,{bank:7,rightOut:9,rightArm:-5}],[1,{bank:-5,leftOut:8,rightArm:-12}]],true),
    war:clip(2.7,[[0,{tilt:-13,spine:6,leftOut:8,rightOut:11,leftArm:-7,rightArm:-10}],
      [.53,{tilt:-9,spine:4,leftOut:12,rightOut:8,leftArm:-10,rightArm:-5}],[1,{tilt:-13,spine:6,leftOut:8,rightOut:11,leftArm:-7,rightArm:-10}]],true)
  };
  const ignitionTime = id => id==='war' ? .45 : id==='mark2' ? .38 : .34;
  const solePoint = {heelZ:-.20,toeZ:.31,soleY:-.832};
  function create(T) {
    const performances=new WeakMap(), bindings=new WeakMap();
    const axisVector=new T.Vector3(), socketVector=new T.Vector3(), socketRotation=new T.Quaternion();
    const euler=new T.Euler(), bodyRotation=new T.Quaternion();
    const upperRotation=new T.Quaternion();
    const half=new Float32Array(size), staged=new Float32Array(size);
    function bind(fig) {
      if (bindings.has(fig)) return bindings.get(fig);
      const u=fig.userData, parts=[...u.arms,u.head];
      const rig={upper:parts.map(o=>o.position.clone()),parts,torso:u.torso.position.clone()};
      bindings.set(fig,rig); return rig;
    }
    function apply(fig, p, stage) {
      const u=fig.userData,r=bind(fig);
      if(!stage) fig.rotation.set(p[slot.tilt]*rad,0,p[slot.bank]*rad,'YXZ');
      u.torso.rotation.set(p[slot.spine]*rad,p[slot.twist]*rad,p[slot.ribRoll]*rad,'YXZ');
      u.hips.rotation.y=p[slot.hip]*rad;
      upperRotation.copy(u.torso.quaternion);
      function mount(i,x,y,z) {
        const part=r.parts[i];
        part.rotation.set(x*rad,y*rad,z*rad,'YXZ');
        if(part.parent!==fig) return;
        part.position.copy(r.upper[i]).sub(r.torso).applyQuaternion(upperRotation).add(r.torso);
        part.quaternion.premultiply(upperRotation);
      }
      mount(0,p[slot.leftArm],p[slot.leftYaw],-p[slot.leftOut]);
      mount(1,p[slot.rightArm],p[slot.rightYaw],p[slot.rightOut]);
      mount(2,p[slot.look],p[slot.pan],p[slot.ear]);
      u.legs[0].rotation.set(p[slot.leftHip]*rad,0,0);
      u.legs[1].rotation.set(p[slot.rightHip]*rad,0,0);
      if(u.wrists) {
        u.wrists[0].rotation.y=p[slot.leftWrist]*rad;
        u.wrists[1].rotation.y=p[slot.rightWrist]*rad;
      }
      if(u.visor) u.visor.rotation.x=p[slot.visor]*rad;
    }
    function stateOf(fig,id='tony') {
      let d=performances.get(fig);
      if(d) return d;
      d={id,pose:new Float32Array(size),out:new Float32Array(size),from:new Float32Array(size),bag:[],
        phase:0,clock:0,previousYaw:null,speed:0,pace:0,fly:false,air:false,flyingTime:0,airTime:0,
        gaitName:'idle',state:'idle',change:-1,flightGesture:'',flightGestureTime:0,
        action:null,actionAge:0,quiet:0,gap:1.6+Math.random()*2,lastIdle:'',turn:0,vertical:0,impact:0,
        result:{step:-1,impact:0,flight:0,gait:0,thrust:0,launched:false,landed:false,state:'idle'}};
      performances.set(fig,d); return d;
    }
    function nextIdle(d) {
      if(!d.bag.length) {
        d.bag=library[d.id].slice();
        for(let i=d.bag.length-1;i>0;i--) {
          const k=Math.floor(Math.random()*(i+1));
          [d.bag[i],d.bag[k]]=[d.bag[k],d.bag[i]];
        }
        if(d.bag[d.bag.length-1]===d.lastIdle) [d.bag[0],d.bag[d.bag.length-1]]=[d.bag[d.bag.length-1],d.bag[0]];
      }
      d.lastIdle=d.bag.pop();return d.lastIdle;
    }
    function act(fig,name) {
      if(!fig) return false;
      const d=stateOf(fig,fig.userData.id);
      if(name!=='ability'&&!takes[name]) return false;
      d.action=name; d.actionAge=0; d.quiet=0; return true;
    }
    function stage(fig,id,name,seconds) {
      if(!fig) return;
      id=rest[id]?id:'tony';
      const take=name==='walk'?walkClips[id]:name==='run'?runClips[id]:takes[name==='ability'?abilities[id]:name];
      flood(staged,rest[id]);
      if(take) sample(take,take.loop?wrap(seconds/take.duration):clamp(seconds/take.duration),staged);
      apply(fig,staged,true);
    }
    function update(fig,input) {
      const id=rest[input.id]?input.id:'tony',d=stateOf(fig,id),p=d.pose,out=d.out,res=d.result;
      const dt=clamp(input.dt||0,0,.125), travel=Math.max(0,input.travel||0);
      const gait=clamp(input.gait||0),yaw=input.yaw||0;
      const yawSpeed=d.previousYaw===null?0:deltaAngle(yaw-d.previousYaw)/Math.max(dt,.001);
      const fly=!!input.flying && (id==='mark2'||id==='mark3'||id==='war');
      const air=!!input.airborne, speed=travel/Math.max(dt,.001);
      const moving=travel>.002 && gait>.035, run=gait>(d.gaitName==='run'?.54:.62);
      const previousState=d.state, previousPhase=d.phase;
      const damping=(rate)=>1-Math.exp(-rate*dt);
      d.id=id;d.previousYaw=yaw;d.clock+=dt;
      d.turn+=(clamp(yawSpeed/4,-1,1)-d.turn)*damping(9);
      d.vertical+=((input.vertical||0)-d.vertical)*damping(11);
      d.pace+=((moving?gait:0)-d.pace)*damping(12);
      d.impact*=Math.exp(-dt*8);res.step=-1;res.launched=fly&&!d.fly;
      res.landed=!fly&&!air&&(d.air||d.fly);
      const heavy=id==='mark1'||id==='war';
      const transition=(name)=>{d.transition=name;d.transitionAge=0;};
      let state;
      flood(p,rest[id]);
      if(fly) {
        if(!d.fly){d.flyingTime=air?.85:0;d.flightGesture='';d.action=null;}
        const elapsed=d.flyingTime+=dt, ignition=ignitionTime(id), prep=ignition*.62;
        const power=clamp(gait*(moving?1:0)+(input.boost?.55:0));
        const mode=input.descending?'approach':power>.77?'fast':power>.10?'cruise':'hover';
        if(elapsed<prep) {state='prepare';sample(takes.prepare,elapsed/prep,p);}
        else if(elapsed<ignition){state='ignite';sample(takes.ignite,(elapsed-prep)/(ignition-prep),p);}
        else if(elapsed<ignition+.45){state='liftOff';sample(takes.liftOff,(elapsed-ignition)/.45,p);}
        else {
          state=mode;
          if(!input.descending && !d.flightGesture){
            if((previousState==='fast'||previousState==='cruise')&&(!moving||gait<.33)) d.flightGesture='airBrake';
            if((previousState==='hover'||previousState==='cruise')&&power>.8&&speed>d.speed+.05) d.flightGesture='accelerate';
            if(d.flightGesture)d.flightGestureTime=0;
          }
          const take=takes[mode];sample(take,wrap(d.clock/take.duration),p);
          if(greeting[id])sample(greeting[id],wrap(d.clock/greeting[id].duration),p,mode==='approach'?.4:1);
          if(d.flightGesture) {
            const g=takes[d.flightGesture];d.flightGestureTime+=dt;
            sample(g,d.flightGestureTime/g.duration,p);
            state=d.flightGesture;
            if(d.flightGestureTime>=g.duration)d.flightGesture='';
          }
          if(!input.descending&&Math.abs(d.turn)>.065) {
            half.fill(0);sample(takes.bankTurn,wrap(d.clock/1.35),half,Math.abs(d.turn));
            if(d.turn<0) {
              half[slot.bank]*=-1;half[slot.twist]*=-1;half[slot.pan]*=-1;
              [half[slot.leftArm],half[slot.rightArm]]=[half[slot.rightArm],half[slot.leftArm]];
              [half[slot.leftOut],half[slot.rightOut]]=[half[slot.rightOut],half[slot.leftOut]];
            }
            for(let k=0;k<size;k++)p[k]+=half[k];
            if(state===mode&&Math.abs(d.turn)>.31)state='bankTurn';
          }
          if(!input.descending&&Math.abs(d.vertical)>.15){
            const verticalClip=d.vertical>0?'climb':'descend', g=takes[verticalClip];
            sample(g,wrap(d.clock/g.duration),p,clamp(Math.abs(d.vertical)/3));
            if(state===mode && Math.abs(d.vertical)>.7)state=verticalClip;
          }
        }
        d.gaitName='idle';d.transition=null;
      } else if(air) {
        if(!d.air||d.fly){d.airTime=0;d.transition=null;d.action=null;}
        d.airTime+=dt;state=d.vertical<-.3||d.fly?'fall':'jump';
        const take=takes[state];sample(take,take.loop?wrap(d.airTime/take.duration):d.airTime/take.duration,p);
      } else {
        const next=moving?(run?'run':'walk'):'idle';
        if(res.landed){transition('land');d.impact=1;}
        else if(next!==d.gaitName) {
          if(next==='run')transition('startRun');
          else if(next==='walk'&&d.gaitName==='idle')transition('startWalk');
          else if(next==='idle'&&d.gaitName!=='idle')transition(d.gaitName==='run'?'brake':'stop');
        }
        d.gaitName=next;state=next;
        if(moving||d.pace>.05) {
          const strideRun=clamp((d.pace-.40)/.43),weight=smooth(strideRun);
          // Distance through one cycle equals twice the horizontal travel
          // between contact extremes of an 0.85-unit rigid leg.
          const strideOf=(g)=>{const f=steps[id][g][0];return 2*.855*(Math.sin(-f[0]*rad)+Math.sin(f[1]*rad));};
          const distance=strideOf('walk')*(1-weight)+strideOf('run')*weight;
          d.phase=wrap(d.phase+travel/Math.max(.8,distance));
          const amp=clamp(d.pace*5);
          sample(walkClips[id],d.phase,p,(1-weight)*amp);
          sample(runClips[id],d.phase,p,weight*amp);
          if(moving&&Math.floor(previousPhase*2)!==Math.floor(d.phase*2))res.step=d.phase<.5?0:1;
          if(Math.abs(d.turn)>.08){
            const direction=d.turn; p[slot.pan]+=12*direction;p[slot.twist]+=7*direction;p[slot.ribRoll]-=3*direction;
          }
        }else {
          sample(breathe,wrap(d.clock/breathe.duration),p);
          if(Math.abs(d.turn)>.22 && !d.transition) {transition('turn');d.turnSide=Math.sign(d.turn);}
        }
        if(d.transition){
          const tr=takes[d.transition], age=d.transitionAge+=dt;
          if(d.transition==='turn'){
            half.fill(0);sample(tr,age/tr.duration,half,d.turnSide);
            for(let k=0;k<size;k++)p[k]+=half[k];
          }else sample(tr,age/tr.duration,p,heavy && d.transition==='land'?1.12:1);
          state=d.transition;
          if(age>=tr.duration)d.transition=null;
        }
      }
      const idle=!fly&&!air&&!moving&&!d.transition;
      if(!idle){d.quiet=0;if(library[id].includes(d.action))d.action=null;}
      if(idle && !d.action){
        d.quiet+=dt;
        if(d.quiet>=d.gap){d.action=nextIdle(d);d.actionAge=0;d.quiet=0;}
      }
      if(d.action){
        const name=d.action==='ability'?abilities[id]:d.action, take=takes[name];
        sample(take,(d.actionAge+=dt)/take.duration,p);
        state=name;
        if(d.actionAge>=take.duration){d.action=null;d.quiet=0;d.gap=2.3+Math.random()*4.4;}
      }
      if(state!==previousState){
        d.from.set(out);d.change=0;
        d.fade=state==='jump'||state==='land'||state==='ignite'||state==='liftOff'?.075:heavy?.18:.125;
      }
      const alpha=d.change<0?1:smooth(clamp((d.change+=dt)/d.fade));
      for(let k=0;k<size;k++)out[k]=d.from[k]+(p[k]-d.from[k])*alpha;
      if(alpha===1)d.change=-1;
      apply(fig,out,false);
      const phaseAir=fly&&d.flyingTime>=ignitionTime(id);
      // Pivot aerial banking around the hips; the world-space input remains owned
      // by the player controller. Grounding includes both toe and heel corners.
      const offset=phaseAir?.97:0;
      axisVector.set(0,offset,0).applyQuaternion(fig.quaternion);
      fig.position.set(out[slot.shift]-axisVector.x,offset-axisVector.y+out[slot.lift],-axisVector.z);
      if(!air&&!phaseAir){
        const floor=input.floor??.112, sole=fig.userData.sole||solePoint;
        const parentY=fig.parent?.position.y||0;
        let low=Infinity;
        for(const leg of fig.userData.legs){
          bodyRotation.copy(fig.quaternion).multiply(leg.quaternion);
          socketVector.copy(leg.position).applyQuaternion(fig.quaternion);
          for(const z of [sole.heelZ,sole.toeZ]){
            axisVector.set(0,sole.soleY,z).applyQuaternion(bodyRotation);
            low=Math.min(low,socketVector.y+axisVector.y);
          }
        }
        fig.position.y=floor-low-parentY+out[slot.lift];
      }
      const thrust=clamp(out[slot.power],0,2.1);
      for(const jet of fig.userData.jets){
        jet.visible=fly&&thrust>.05;
        if(jet.visible)jet.scale.set(.65+thrust*.26,thrust,.65+thrust*.26);
      }
      d.speed=speed;d.fly=fly;d.air=air;d.state=state;
      res.impact=d.impact;res.thrust=thrust;res.flight+=(Number(fly)-res.flight)*damping(8);
      res.gait=d.pace;res.state=state;
      return res;
    }
    return {update, act, stage, idles:id=>(library[id]||library.tony).slice(),
      reset(fig){performances.delete(fig);}};
  }
  return {create,ignitionTime};
})();
