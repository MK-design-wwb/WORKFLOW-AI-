export interface Message {
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
  file?: {
    preview: string;
    data: File;
  };
}
