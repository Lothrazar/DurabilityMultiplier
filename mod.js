// Built on D2RMM API 
// https://www.nexusmods.com/diablo2resurrected/mods/169
// https://olegbl.github.io/d2rmm/

// all files that are read/written are listed here
const armorFilename = 'global\\excel\\armor.txt';
const weaponsFilename = 'global\\excel\\weapons.txt';


// 'config' is a global object from config.json that is read or generated
// data schema from mod.json (all int, 1 = vanilla):
// normalArmorMultiplier, exceptionalArmorMultiplier, eliteArmorMultiplier
// normalWeaponMultiplier, exceptionalWeaponMultiplier, eliteWeaponMultiplier
// affectArmor: boolean REMOVED allow all armor affected
// affectWeapons: boolean REMOVED
const armorMultipliers = {
  normal: config.normalArmorMultiplier,
  exceptional: config.exceptionalArmorMultiplier,
  elite: config.eliteArmorMultiplier,
};
const weaponMultipliers = {
  normal: config.normalWeaponMultiplier,
  exceptional: config.exceptionalWeaponMultiplier,
  elite: config.eliteWeaponMultiplier,
};
// returns the multiplier for this row based on which tier it is, or 1 if unknown
function getMultiplier(row, multipliers) {
  if (row.code === row.normcode) {
    return multipliers.normal;
  }
  if (row.code === row.ubercode) {
    return multipliers.exceptional;
  }
  if (row.code === row.ultracode) {
    return multipliers.elite;
  }
  return 1;
}

// Throwing weapons are never changed (they have a hidden durability stat)
const throwingTypes = ['tkni', 'taxe', 'jave', 'ajav'];
function isThrowing(row) {
  return throwingTypes.includes(row.type) || row.stackable === '1';
}

// rows with no durability or already indestructible are skipped
function hasDurability(row) {
  return row.code !== '' && row.nodurability !== '1' && row.durability !== '';
}

const MAX_DURABILITY = 255; // game 8 bit max

// returns # changed
function applyMultiplier(filename, multipliers) {
  // nothing to do if every tier is vanilla
  if (multipliers.normal <= 1 && multipliers.exceptional <= 1 && multipliers.elite <= 1) {
    return 0;
  }

  const data = D2RMM.readTsv(filename, { removeCarriageReturns: true });
  let changed = 0;

  data.rows.forEach((row) => {
    if (!hasDurability(row) || isThrowing(row)) {
      return;
    }
    const base = parseInt(row.durability, 10) || 0;
    const multiplier = getMultiplier(row, multipliers);
    if (base <= 0 || multiplier <= 1) {
      return;
    }
    row.durability = Math.min(Math.floor(base * multiplier), MAX_DURABILITY).toString();
    changed++;
  });

  D2RMM.writeTsv(filename, data, { addCarriageReturns: true });
  return changed;
}

applyMultiplier(armorFilename, armorMultipliers);
applyMultiplier(weaponsFilename, weaponMultipliers);

//console.log('DurabilityMultiplier armor rows changed: ' + applyMultiplier(armorFilename, armorMultipliers));
// console.log('DurabilityMultiplier weapon rows changed: ' + applyMultiplier(weaponsFilename, weaponMultipliers));
