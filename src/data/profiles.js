import { students } from './students';

/** Profiles come from the /students folders; see students/_TEMPLATE/profile.txt. */
export const profiles = students.map((student) => student.profile);

export const getProfileById = (id) => profiles.find((p) => p.id === id);
