export const validatePassword = (password: string): boolean => {
  const envPassword = import.meta.env.VITE_APP_PASSWORD;
  return password === envPassword;
};

export const validateStickyNoteContent = (content: string): boolean => {
  return content.trim().length > 0 && content.length <= 500;
};

export const validateUserName = (name: string): boolean => {
  return name.trim().length > 0 && name.length <= 20;
};