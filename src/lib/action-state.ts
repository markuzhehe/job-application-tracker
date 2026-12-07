export type FormActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: string;
};

export const emptyActionState: FormActionState = {};
