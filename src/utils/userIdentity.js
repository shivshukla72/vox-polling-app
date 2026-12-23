const USER_ID_KEY = 'vox_user_id';

export function getUserId() {
  const existingUserId = localStorage.getItem(USER_ID_KEY);
  
  if(existingUserId) {
    return existingUserId;
  }

  const newUserId = crypto.randomUUID();

  localStorage.setItem(USER_ID_KEY, newUserId);

  return newUserId;
}