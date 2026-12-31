// Fresh games only. Old checkpoints and stage replays carry their own seed.
// A full zero-tool witness for each entry lives in playcheck/openings.json.
export const FRESH_OPENINGS: readonly number[] = Object.freeze([1,3,4,6,2,8,7,13,144,94,63,39]);
export function openingFor(stageId:string): number {
 const m=/^mainline-(0[1-9]|1[0-2])$/.exec(stageId);
 return m?FRESH_OPENINGS[Number(m[1])-1]:1;
}
