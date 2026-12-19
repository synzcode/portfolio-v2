export type Detail =
  | 'resume'
  | 'expertise'
  | 'contact'
  | 'stack'
  | 'projects'
  | 'experience'
  | { project: number }
  | { skill: number }
export type Open = (detail: Detail) => void
