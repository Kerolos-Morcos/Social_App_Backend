import type { genderEnum } from "../../Common/Types/enum.js";

export type signUpBody = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age?: number;
  phoneNumber?: string;
  gender?: genderEnum;
};

export type loginBody = {
  email: string;
  password: string;
};
