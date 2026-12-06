/* ===========================================================
   RAYAN'S DASHBOARD  -  change this file to design your own!
   Style: e-tron virtual cockpit (power meter, km/h, gear, tilt target)
   -----------------------------------------------------------
   The app calls two functions:

   Dashboard.init(box)   once at the start. "box" is the empty
                         area in the middle of the screen.
   Dashboard.update(car) about 20 times a second, with:
       car.speed        -100..100  motor power (minus = reverse)
       car.kmh          real speed in km/h (from the wheel motor)
       car.gear         'P' | 'D' | 'R' | 'N'
       car.steer        -1..1      minus = left, plus = right
       car.mode         'slow' | 'normal' | 'turbo'
       car.drift        true when drift mode is on
       car.drivetrain   'awd' | 'rwd' | 'fwd'
       car.battery      hub battery % (or null)
       car.connected    true when the car is connected
       car.calibrating  true while the steering is being centered
       car.pitch        tilt nose up/down in degrees (or null)
       car.roll         tilt to the side in degrees (or null)
       car.odometer     meters driven since the start point
       car.homeDistance meters from the start point
       car.returning    true while the car drives back to its start
       car.homeProgress 0..100 how far the trip back is
   =========================================================== */
const Dashboard = {
  init(box) {
    const R = 56, C = { x:180, y:80 };
    // arc helper: angles in degrees, 0 = up, clockwise
    const pt = (a, r) => [C.x + r * Math.sin(a * Math.PI / 180), C.y - r * Math.cos(a * Math.PI / 180)];
    const arc = (a1, a2, r) => { const [x1, y1] = pt(a1, r), [x2, y2] = pt(a2, r); return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
    this.arc = arc; this.R = R;
    let ticks = '';
    for (let i = 0; i <= 10; i++) { const a = -135 + i * 27, [x1, y1] = pt(a, R - 10), [x2, y2] = pt(a, R - (i % 5 ? 13 : 16)); ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
    box.innerHTML = `
<svg class="vc" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="vcBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14161a"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <linearGradient id="vcRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1c20" stop-opacity="0"/><stop offset="1" stop-color="#3a3d44"/></linearGradient>
    <radialGradient id="vcGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff2a3a" stop-opacity=".9"/><stop offset="1" stop-color="#ff2a3a" stop-opacity="0"/></radialGradient>
    <filter id="vcSoft"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <rect width="360" height="160" rx="14" fill="url(#vcBg)"/>
  <!-- top bar -->
  <line x1="60" y1="16" x2="300" y2="16" stroke="#3a2a2c" stroke-width="1"/>
  <g id="vcPark" opacity="0"><circle cx="112" cy="9" r="6" fill="none" stroke="#ff3b30" stroke-width="1.4"/><text x="112" y="11.6" class="vc-t" font-size="7.5" fill="#ff3b30" text-anchor="middle" font-weight="800">P</text></g>
  <text id="vcClock" x="180" y="12" class="vc-t" font-size="9" fill="#cfd3da" text-anchor="middle">--:--</text>
  <text id="vcDt" x="248" y="12" class="vc-t" font-size="8" fill="#9aa1ab" text-anchor="middle">AWD</text>

  <!-- left: road and car -->
  <g id="vcRoadG">
    <polygon points="8,148 104,148 62,30 50,30" fill="url(#vcRoad)"/>
    <line x1="8" y1="148" x2="50" y2="30" stroke="#d9dde3" stroke-opacity=".75" stroke-width="1.2"/>
    <line x1="104" y1="148" x2="62" y2="30" stroke="#d9dde3" stroke-opacity=".75" stroke-width="1.2"/>
    <line id="vcDash" x1="56" y1="148" x2="56" y2="30" stroke="#d9dde3" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="8 10"/>
    <g id="vcCar" transform="translate(56,118)">
      <ellipse cx="0" cy="17" rx="27" ry="4" fill="#000" opacity=".6"/>
      <rect x="-24" y="6" width="8" height="12" rx="2" fill="#0b0b0c"/><rect x="16" y="6" width="8" height="12" rx="2" fill="#0b0b0c"/>
      <path d="M-25 12 L-23 0 Q-20 -6 -14 -8 L-10 -16 Q0 -19 10 -16 L14 -8 Q20 -6 23 0 L25 12 Z" fill="#c9ced6"/>
      <path d="M-9 -15 Q0 -17.5 9 -15 L12 -8 L-12 -8 Z" fill="#20262e"/>
      <rect x="-22" y="0" width="44" height="3.2" rx="1.5" fill="#ff1f2f"/>
      <rect x="-22" y="0" width="44" height="3.2" rx="1.5" fill="url(#vcGlow)" filter="url(#vcSoft)" id="vcBrake" opacity=".4"/>
      <rect x="-8" y="5" width="16" height="5" rx="1" fill="#1a1d22"/>
    </g>
  </g>

  <!-- center: power meter -->
  <g class="vc-ring">
    <path d="${arc(-135, 135, R)}" stroke="#2b2e34" stroke-width="7" fill="none" stroke-linecap="butt"/>
    <path id="vcCharge" d="${arc(-160, -138, R)}" stroke="#39d36b" stroke-width="7" fill="none" opacity=".15"/>
    <path id="vcPower" d="${arc(-135, 135, R)}" stroke="#f2f4f7" stroke-width="7" fill="none"/>
    <path d="${arc(84, 135, R + 6)}" stroke="#ff3b30" stroke-width="1" fill="none" opacity=".8"/>
    <g stroke="#6a707a" stroke-width="1">${ticks}</g>
    <text x="${pt(-150, R + 12)[0]}" y="${pt(-150, R + 12)[1]}" class="vc-t" font-size="5.5" fill="#39d36b" text-anchor="middle" transform="rotate(-60 ${pt(-150, R + 12).join(' ')})">CHARGE</text>
    <text id="vcBoost" x="${pt(118, R + 12)[0]}" y="${pt(118, R + 12)[1]}" class="vc-t" font-size="5.5" fill="#777" text-anchor="middle" transform="rotate(30 ${pt(118, R + 12).join(' ')})">BOOST</text>
    <text x="${pt(-120, R + 11)[0] - 2}" y="${pt(-120, R + 11)[1] + 14}" class="vc-t" font-size="5.5" fill="#9aa1ab">%POWER</text>
  </g>
  <text id="vcBatt" x="180" y="46" class="vc-t" font-size="10" fill="#e8ebef" text-anchor="middle">⚡ --%</text>
  <text id="vcKmh" x="180" y="86" class="vc-t vc-num" font-size="30" fill="#fff" text-anchor="middle" font-weight="700">0</text>
  <text x="180" y="96" class="vc-t" font-size="6.5" fill="#cfd3da" text-anchor="middle">km/h</text>
  <text id="vcGear" x="180" y="120" class="vc-t" font-size="19" fill="#fff" text-anchor="middle" font-weight="700">P</text>
  <g id="vcReady" opacity="0"><rect x="134" y="92" width="26" height="9" rx="1.5" fill="none" stroke="#9be15d" stroke-width=".8"/><text x="147" y="99" class="vc-t" font-size="6" fill="#9be15d" text-anchor="middle" font-weight="700">READY</text></g>
  <path d="M136 146 L146 136 L214 136 L224 146" fill="none" stroke="#9aa1ab" stroke-width=".8"/>
  <text id="vcMode" x="180" y="145" class="vc-t" font-size="7" fill="#ff3b30" text-anchor="middle" font-weight="700" letter-spacing=".5">COMFORT</text>

  <!-- right: tilt target -->
  <g transform="translate(300,80)">
    <circle r="34" fill="none" stroke="#cfd3da" stroke-width="2.2"/>
    <circle r="23" fill="none" stroke="#4a4f57" stroke-width="1"/>
    <circle r="12" fill="none" stroke="#4a4f57" stroke-width="1"/>
    <line x1="-40" y1="0" x2="40" y2="0" stroke="#4a4f57"/><line x1="0" y1="-40" x2="0" y2="40" stroke="#4a4f57"/>
    <circle id="vcDotGlow" r="9" fill="url(#vcGlow)"/>
    <circle id="vcDot" r="3.6" fill="#ff2a3a"/>
    <text id="vcPitch" x="0" y="-43" class="vc-t" font-size="9" fill="#ff8a80" text-anchor="middle">--°</text>
    <text id="vcRollR" x="44" y="3" class="vc-t" font-size="9" fill="#ff8a80">--°</text>
    <text x="0" y="51" class="vc-t" font-size="6" fill="#9aa1ab" text-anchor="middle" letter-spacing="1">TILT</text>
  </g>

  <!-- bottom bar -->
  <line x1="40" y1="150" x2="320" y2="150" stroke="#2b2e34"/>
  <text id="vcOdo" x="14" y="157" class="vc-t" font-size="7.5" fill="#cfd3da">ODO 0.0 m</text>
  <text id="vcHome" x="346" y="157" class="vc-t" font-size="7.5" fill="#cfd3da" text-anchor="end">🏠 0.00 m</text>
</svg>`;
    const q = id => box.querySelector('#' + id);
    Object.assign(this, { power:q('vcPower'), charge:q('vcCharge'), boost:q('vcBoost'), kmh:q('vcKmh'), gear:q('vcGear'), ready:q('vcReady'),
      mode:q('vcMode'), batt:q('vcBatt'), park:q('vcPark'), clock:q('vcClock'), dt:q('vcDt'), car:q('vcCar'), dash:q('vcDash'), brake:q('vcBrake'),
      dot:q('vcDot'), dotGlow:q('vcDotGlow'), pitch:q('vcPitch'), roll:q('vcRollR'), odo:q('vcOdo'), home:q('vcHome') });
    this.len = this.power.getTotalLength();
    this.power.style.strokeDasharray = this.len;
    this.road = 0; this.lastSpeed = 0; this.slide = 0;
  },

  update(car) {
    const power = Math.min(1, Math.abs(car.speed) / 100);
    this.power.style.strokeDashoffset = this.len * (1 - power);
    this.boost.setAttribute('fill', power > .85 ? '#ff3b30' : '#777');
    // "charge" lights up when you let go while still rolling (like regen braking)
    const coasting = car.speed === 0 && car.kmh > 0.05;
    this.charge.style.opacity = coasting ? 1 : .15;
    this.brake.style.opacity = coasting || car.gear === 'P' ? 1 : .4;

    this.kmh.textContent = car.kmh < 10 ? car.kmh.toFixed(1) : Math.round(car.kmh);
    this.gear.textContent = car.gear || 'P';
    this.park.style.opacity = car.gear === 'P' && car.connected ? 1 : 0;
    this.ready.style.opacity = car.connected && !car.calibrating ? 1 : 0;
    this.batt.textContent = '⚡ ' + (car.battery == null ? '--' : car.battery) + '%';
    this.mode.textContent = car.calibrating ? 'CENTERING' : car.returning ? 'GOING HOME ' + car.homeProgress + '%' :
      car.drift ? 'DRIFT' : { slow:'EFFICIENCY', normal:'COMFORT', turbo:'DYNAMIC' }[car.mode];
    this.mode.setAttribute('fill', car.returning ? '#39d36b' : car.drift ? '#f5a623' : '#ff3b30');
    this.dt.textContent = (car.drivetrain || 'awd').toUpperCase();
    const d = new Date(); this.clock.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');

    // road moves with speed, car leans with steering and slides in drift
    const dir = car.gear === 'R' ? -1 : 1;
    this.road = (this.road + dir * car.kmh * 6) % 18;
    this.dash.setAttribute('stroke-dashoffset', this.road);
    const slideTarget = car.drift && Math.abs(car.speed) > 20 ? -car.steer * 14 : -car.steer * 5;
    this.slide += (slideTarget - this.slide) * .2;
    this.car.setAttribute('transform', `translate(${56 + car.steer * 16},118) rotate(${this.slide})`);

    // tilt target
    if (car.pitch != null) {
      const k = 30 / 45, x = Math.max(-34, Math.min(34, car.roll * k)), y = Math.max(-34, Math.min(34, -car.pitch * k));
      for (const el of [this.dot, this.dotGlow]) { el.setAttribute('cx', x); el.setAttribute('cy', y); }
      this.pitch.textContent = Math.round(car.pitch) + '°';
      this.roll.textContent = Math.round(car.roll) + '°';
      const danger = Math.abs(car.roll) > 35 || Math.abs(car.pitch) > 40;
      this.dotGlow.setAttribute('r', danger ? 16 : 9);
    }
    this.odo.textContent = 'ODO ' + (car.odometer || 0).toFixed(1) + ' m';
    this.home.textContent = '🏠 ' + (car.homeDistance || 0).toFixed(2) + ' m';
  }
};
