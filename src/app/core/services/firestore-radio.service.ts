import { Injectable, inject } from '@angular/core';

import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  docData,
  updateDoc,
  deleteDoc,
  deleteField,
  doc
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';

import { Radio } from '../models/radio';

export type RadioData = Omit<Radio, 'id' | 'name'>;

@Injectable({
  providedIn: 'root'
})
export class FirestoreRadioService {

  private firestore = inject(Firestore);

  private radiosCollection = collection(this.firestore, 'radios');

  radios$ = collectionData(
    this.radiosCollection,
    { idField: 'id' }
  ) as Observable<Radio[]>;

  async addRadio(radio: RadioData) {
    return addDoc(this.radiosCollection, radio);
  }

  getRadioById(id: string) {
    return docData(
      doc(this.firestore, `radios/${id}`),
      { idField: 'id' }
    ) as Observable<Radio | undefined>;
  }

  async updateRadio(id: string, radio: RadioData) {
    return updateDoc(doc(this.firestore, `radios/${id}`), {
      ...radio,
      // fields that are no longer used
      name: deleteField(),
      description: deleteField(),
      specs: deleteField()
    });
  }

  async deleteRadio(id: string) {
    return deleteDoc(doc(this.firestore, `radios/${id}`));
  }
}
