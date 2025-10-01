
// This file re-exports all auth functions from the utils directory
// This maintains backward compatibility while making the codebase more maintainable

export {
  loginUser,
  logoutUser,
  resetPassword,
  createNewUser,
  inviteStaff,
  createNewHospital,
  fetchUserProfile
} from './utils';
