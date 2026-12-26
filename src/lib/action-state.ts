export type ActionState = {
  ok: boolean;
  message: string;
  releaseId?: string;
};

export const initialActionState: ActionState = { ok: true, message: "" };
