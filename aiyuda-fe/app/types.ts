//--- Profile.tsx
type State = {
  email: string;
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
  personalInfo: [];
};

type Handle = {
  openEmail: boolean;
  openPass: boolean;
  showOldPass: boolean;
  showNewPass: boolean;
  showConfPass: boolean;
};

const Values = {
  State: {
    email: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    personalInfo: [],
  } satisfies State,

  Handle: {
    openEmail: false,
    openPass: false,
    showOldPass: false,
    showNewPass: false,
    showConfPass: false,
  } satisfies Handle,
};

//--- Ayuda.tsx

// Face Recognition Types

export interface FaceMatch {
  Similarity: number;
  Face: {
    BoundingBox: {
      Width: number;
      Height: number;
      Left: number;
      Top: number;
    };
    Confidence: number;
  };
}

export interface CompareFacesResponse {
  FaceMatches: FaceMatch[];
}