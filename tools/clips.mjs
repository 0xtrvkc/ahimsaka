// Which recordings Ahimsaka uses, and under what name.
export const MOVES = {
  ahimsaka: [
    ['Sprint_Loop', { as: 'run', loop: 1, fps: 30, still: 1 }],
    ['Jump_Start', { as: 'leap', fps: 20, still: 1 }],
    ['Jump_Loop', { as: 'air', loop: 1, fps: 8, still: 1 }],
    ['Jump_Land', { as: 'land', fps: 20, still: 1 }],
    ['Sword_Attack', { as: 'slash', fps: 24, still: 1 }],
    ['Idle_Loop', { as: 'idle', loop: 1, fps: 8, still: 1 }],
    ['Fixing_Kneeling', { as: 'kneel', loop: 1, fps: 8, still: 1 }],
    ['Death01', { as: 'fall', fps: 20 }],
    ['Sitting_Idle_Loop', { as: 'ride', loop: 1, fps: 8, still: 1 }],
    ['Roll', { as: 'roll', fps: 24, still: 1 }],
    ['Hit_Chest', { as: 'hurt', fps: 20, still: 1 }],
    ['Swim_Fwd_Loop', { as: 'fly', loop: 1, fps: 12, still: 1 }],
    ['Walk_Loop', { as: 'walk', loop: 1, fps: 20, still: 1 }],
  ],
};
