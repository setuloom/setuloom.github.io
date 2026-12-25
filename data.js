/* Sutradhar: syllabus data. Periods and marks for Class 12 Physics follow the CBSE 2026-27 course structure (160 periods, 70 marks).
   CBSE gives periods per unit; the split inside a unit, and every "needs" link, is Sutradhar's own and can be edited. */
(function(G){
const U=[
 {k:"prior",n:"Class 11 roots",c:"#cfc8b4"},
 {k:"I",n:"Electrostatics",c:"#f4b22c"},{k:"II",n:"Current electricity",c:"#ff7f3a"},{k:"III",n:"Magnetic effects",c:"#f0476f"},
 {k:"IV",n:"Induction and AC",c:"#d45bc6"},{k:"V",n:"EM waves",c:"#8f7bff"},{k:"VI",n:"Optics",c:"#4fb4f5"},
 {k:"VII",n:"Dual nature",c:"#27c4b0"},{k:"VIII",n:"Atoms and nuclei",c:"#7fce5a"},{k:"IX",n:"Semiconductors",c:"#d8dd4a"}];
const G5=[{u:["I","II"],m:16},{u:["III","IV"],m:17},{u:["V","VI"],m:18},{u:["VII","VIII"],m:12},{u:["IX"],m:7}];
// id, name, unit, chapter, periods, needs, question, options, answer
const C=[
["vec","Vectors","prior",0,0,"","Two forces of 3 N and 4 N act at right angles. The resultant is",["1 N","5 N","7 N","12 N"],1],
["cal","Rates of change","prior",0,0,"","If x = 3t² then dx/dt at t = 2 is",["6","9","12","36"],2],
["wen","Work and energy","prior",0,0,"vec","A 2 kg body speeds up from rest to 3 m/s. The work done on it is",["3 J","6 J","9 J","18 J"],2],
["cir","Circular motion","prior",0,0,"vec","A body moves in a circle at constant speed. Its acceleration points",["along its velocity","away from the centre","towards the centre","nowhere, it is zero"],2],
["osc","Oscillations and waves","prior",0,0,"cal","A wave has frequency 5 Hz and wavelength 2 m. Its speed is",["0.4 m/s","2.5 m/s","7 m/s","10 m/s"],3],
["cou","Coulomb's law","I",1,4,"vec","The distance between two charges is doubled. The force between them becomes",["one half","one quarter","twice","four times"],1],
["fld","Electric field","I",1,3,"cou","The electric field at a point is the force per unit",["mass","distance","positive test charge","current"],2],
["dip","Electric dipole","I",1,3,"fld vec","A dipole in a uniform electric field feels",["a force and a torque, always","no net force, but a torque in general","a net force only","nothing at all"],1],
["gau","Gauss's law","I",1,4,"fld","A closed surface holds no net charge. The total flux through it is",["zero","infinite","always positive","set by its area"],0],
["pot","Electric potential","I",2,4,"fld wen","Moving a charge along an equipotential surface takes",["positive work","negative work","zero work","work that depends on speed"],2],
["die","Conductors and dielectrics","I",2,3,"pot gau","In electrostatic equilibrium, the field inside a conductor is",["zero","uniform and non-zero","largest at the centre","equal to the outside field"],0],
["cap","Capacitors","I",2,5,"pot die","A slab with K = 2 fills an isolated charged capacitor. Its capacitance",["halves","stays the same","doubles","becomes zero"],2],
["dri","Drift velocity","II",3,4,"fld","At fixed length and temperature, the voltage across a wire doubles. The drift speed",["halves","doubles","stays the same","becomes four times"],1],
["ohm","Ohm's law and resistance","II",3,4,"dri pot","A wire is stretched to twice its length at constant volume. Its resistance becomes",["half","twice","four times","unchanged"],2],
["emf","Cells and EMF","II",3,4,"ohm","A 2 V cell with internal resistance 1 Ω drives a 3 Ω resistor. The current is",["0.5 A","0.67 A","1 A","2 A"],0],
["kir","Kirchhoff and Wheatstone","II",3,6,"emf","Kirchhoff's junction rule follows from conservation of",["energy","charge","momentum","mass"],1],
["lor","Force on a moving charge","III",4,5,"vec cir","A charge moves parallel to a magnetic field. The magnetic force on it is",["qvB","qvB/2","zero","infinite"],2],
["bio","Biot-Savart law","III",4,4,"dri vec","The field at the centre of a circular loop of fixed current varies with radius r as",["r","1/r","1/r²","r²"],1],
["amp","Ampere's law","III",4,3,"bio","The field near a long straight wire, at distance r, varies as",["1/r","1/r²","r","it is constant"],0],
["wir","Force between wires","III",4,4,"lor amp","Two parallel wires carry current in the same direction. They",["repel","attract","feel no force","only rotate"],1],
["gal","Moving-coil galvanometer","III",4,5,"wir ohm","To turn a galvanometer into an ammeter, connect a",["high resistance in series","low resistance in parallel","high resistance in parallel","capacitor in series"],1],
["mag","Magnetism and matter","III",5,4,"dip gal","A substance weakly repelled by a magnet is",["ferromagnetic","paramagnetic","diamagnetic","ferrimagnetic"],2],
["far","Faraday's law","IV",6,5,"bio cal ohm","The induced EMF in a loop depends on",["the flux through it","how fast the flux changes","its resistance","its mass"],1],
["len","Lenz's law","IV",6,2,"far wen","Lenz's law is a consequence of conservation of",["charge","mass","energy","current"],2],
["ind","Inductance","IV",6,3,"far amp","Current in a coil doubles. The magnetic energy stored in it becomes",["half","twice","four times","unchanged"],2],
["pha","AC and phasors","IV",7,4,"osc ohm","Mains is 220 V rms. Its peak voltage is about",["156 V","220 V","311 V","440 V"],2],
["lcr","LCR and resonance","IV",7,5,"pha ind cap","At resonance in a series LCR circuit, the impedance equals",["R","ωL","1/ωC","zero"],0],
["pow","AC power and transformers","IV",7,5,"lcr far","An ideal transformer steps voltage up 10 times. The current becomes",["10 times","the same","one tenth","one hundredth"],2],
["dis","Displacement current","V",8,2,"amp cap far","Displacement current arises from a changing",["electric flux","temperature","resistance","mass"],0],
["spe","EM spectrum","V",8,2,"dis osc","Which of these has the shortest wavelength?",["Radio waves","Infrared","Ultraviolet","Gamma rays"],3],
["mir","Spherical mirrors","VI",9,4,"","A concave mirror has radius of curvature 40 cm. Its focal length is",["10 cm","20 cm","40 cm","80 cm"],1],
["ref","Refraction and TIR","VI",9,5,"","Total internal reflection can happen when light goes from",["air to glass","glass to air","air to water","water to glass"],1],
["ens","Lenses","VI",9,5,"ref mir","A lens has focal length +50 cm. Its power is",["+0.5 D","+2 D","+5 D","+50 D"],1],
["pri","Prisms","VI",9,2,"ref","At minimum deviation, the ray inside a symmetric prism is",["parallel to the base","at right angles to the base","totally reflected","absorbed"],0],
["ins","Microscopes and telescopes","VI",9,4,"ens","A telescope in normal adjustment has fo = 100 cm and fe = 5 cm. Its magnification has size",["5","20","105","500"],1],
["huy","Huygens' principle","VI",10,3,"osc ref","Every point on a wavefront acts as a source of",["electrons","secondary wavelets","heat","polarised charge"],1],
["yds","Young's double slit","VI",10,4,"huy","The distance between the two slits is doubled. The fringe width",["halves","doubles","stays the same","becomes four times"],0],
["dif","Diffraction","VI",10,3,"yds","A single slit is made narrower. Its central bright band",["gets narrower","gets wider","stays the same","disappears"],1],
["pho","Photoelectric effect","VII",11,3,"spe wen pot","Brighter light of the same frequency, above threshold, gives",["faster electrons","more electrons per second","fewer electrons","a higher threshold"],1],
["ein","Einstein's equation","VII",11,3,"pho","Photons of 5 eV hit a metal of work function 2 eV. The maximum kinetic energy is",["2 eV","3 eV","5 eV","7 eV"],1],
["deb","Matter waves","VII",11,2,"ein","A particle's momentum doubles. Its de Broglie wavelength",["halves","doubles","stays the same","becomes four times"],0],
["rut","Rutherford's atom","VIII",12,3,"cou wen","Most alpha particles pass straight through gold foil because the atom is mostly",["electrons","empty space","neutrons","positive charge"],1],
["boh","Bohr model","VIII",12,4,"rut deb cir","Hydrogen's ground state is −13.6 eV. Its n = 2 level is",["−27.2 eV","−6.8 eV","−3.4 eV","−1.5 eV"],2],
["hyd","Hydrogen spectrum","VIII",12,2,"boh spe","Balmer lines come from electrons falling to",["n = 1","n = 2","n = 3","n = 4"],1],
["nuc","Nuclear size","VIII",13,2,"rut","Nuclear radius grows with mass number A as",["A","A²","A^(1/3)","A^(1/2)"],2],
["bin","Binding energy","VIII",13,4,"nuc","Binding energy per nucleon is highest for nuclei near",["hydrogen","helium","iron","uranium"],2],
["ban","Energy bands","IX",14,3,"boh","Silicon doped with a pentavalent atom becomes",["p-type","n-type","an insulator","a superconductor"],1],
["pnj","p-n junction","IX",14,4,"ban dri fld","In forward bias, the depletion region",["widens","narrows","stays the same","turns metallic"],1],
["rec","Rectifiers","IX",14,3,"pnj pha","A full-wave rectifier runs on 50 Hz mains. Its output ripple has frequency",["25 Hz","50 Hz","100 Hz","200 Hz"],2]];
const phys={id:"phy12",name:"Class 12 Physics",board:"CBSE 2026-27",total:70,units:U,groups:G5,
 concepts:C.map(r=>({id:r[0],n:r[1],u:r[2],ch:r[3],p:r[4],needs:r[5]?r[5].split(" "):[],q:r[6],o:r[7],a:r[8]})).map((c,i)=>{if(c.a===1&&i%3){const k=i%3===1?3:0,o=c.o.slice();[o[1],o[k]]=[o[k],o[1]];return{...c,o,a:k}}return c}),
 chapters:{1:"Electric charges and fields",2:"Potential and capacitance",3:"Current electricity",4:"Moving charges and magnetism",5:"Magnetism and matter",6:"Electromagnetic induction",7:"Alternating current",8:"Electromagnetic waves",9:"Ray optics",10:"Wave optics",11:"Dual nature",12:"Atoms",13:"Nuclei",14:"Semiconductors"}};
const maths=`# Unit | Concept | periods | marks | needs
Number systems | Real numbers | 6 | 6 |
Algebra | Polynomials | 7 | 3 | Real numbers
Algebra | Linear equations in two variables | 15 | 6 | Polynomials
Algebra | Quadratics by factorising | 8 | 4 | Polynomials
Algebra | Quadratic formula | 7 | 3 | Quadratics by factorising
Algebra | Arithmetic progressions | 10 | 4 | Linear equations in two variables
Coordinate geometry | Distance formula | 8 | 3 | Real numbers
Coordinate geometry | Section formula | 7 | 3 | Distance formula
Geometry | Similar triangles | 9 | 5 |
Geometry | Proportionality theorem | 6 | 4 | Similar triangles
Geometry | Tangents to a circle | 10 | 6 | Similar triangles
Trigonometry | Trigonometric ratios | 10 | 5 | Similar triangles
Trigonometry | Identities | 15 | 3 | Trigonometric ratios, Quadratics by factorising
Trigonometry | Heights and distances | 10 | 4 | Trigonometric ratios
Mensuration | Areas of sectors | 12 | 4 | Real numbers
Mensuration | Surface area and volume | 12 | 6 | Areas of sectors
Statistics and probability | Mean, median, mode | 18 | 6 | Real numbers
Statistics and probability | Probability | 10 | 5 | Real numbers`;
G.DATA={phys,maths,palette:U.slice(1).map(u=>u.c)};
})(typeof window!=="undefined"?window:globalThis);
/* Class 12 Physics inside the seven-year map: how its roots and chapters join the library, and one hardcore question per chapter. */
(function(G){
const root={vec:["P11.3"],cal:["M11.12"],wen:["P11.5"],cir:["P11.4"],osc:["P11.13","P11.14"]};
const more={cou:["S9.8"],ohm:["S10.11"],lor:["S10.12"],mir:["S10.9"],ref:["S10.9"],ens:["S10.10"],rut:["C11.2"],hyd:["C11.2"],far:["S10.12"],bin:["S9.9"]};
const hard={cou:["Charges q and 4q sit 3 m apart. Where does a third charge feel no force?","1 m from q, between them"],gau:["A charge q sits at a corner of a cube. What flux leaves the cube?","q/8ε₀, as eight such cubes would surround it"],
cap:["Two equal capacitors, one at V and one empty, are joined. What share of the energy is lost?","Half"],kir:["Twelve equal resistors R form a cube. Find the resistance across a body diagonal","5R/6"],
lor:["A proton and an alpha particle enter a field with equal kinetic energy. Compare their radii","They are equal, as √m/q is the same"],mag:["A bar magnet of moment M is bent into a semicircle. Find its new moment","2M/π"],
far:["A rod of length l turns at ω about one end in field B. Find the EMF","½Bωl²"],lcr:["In a series LCR circuit VR = 80 V, VL = 100 V, VC = 40 V. Find the supply voltage","100 V, from √(80² + 60²)"],
dis:["A capacitor charges with 2 A in its wires. What is the displacement current between the plates?","2 A"],ens:["A lens of glass, n = 1.5, has f = 20 cm in air. Find f in water, n = 4/3","80 cm"],
yds:["A film of thickness t and index n covers one slit. How far does the pattern move, in path terms?","(n − 1)t, towards the covered slit"],ein:["Light of 6.2 eV and then 4.2 eV gives stopping voltages of 4 V and what?","2 V, as the work function is 2.2 eV"],
boh:["What is the wavelength ratio of the first Lyman line to the first Balmer line?","5 : 27"],bin:["A sample falls to 1/16 of its activity in 40 days. Find its half-life","10 days"],pnj:["Why can't you measure a diode's barrier voltage by joining a voltmeter across it?","Contact potentials at the leads cancel it, and no current flows at equilibrium"]};
DATA.phys.concepts.forEach(c=>{if(hard[c.id])c.hard=hard[c.id]});DATA.join={root,more};
})(typeof window!=="undefined"?window:globalThis);
