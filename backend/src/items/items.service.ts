import { Injectable, NotFoundException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { CreateItemDto } from './dto/create-item.dto';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  admin.initializeApp();
}

@Injectable()
export class ItemsService {
  private get db() {
    return admin.firestore();
  }
  
  private get collection() {
    return this.db.collection('items');
  }

  async getItems(userId: string) {
    const snapshot = await this.collection
      .where('userId', '==', userId)
      .orderBy('bought', 'asc')
      .orderBy('createdAt', 'desc')
      .get();
      
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  }

  async addItem(userId: string, createItemDto: CreateItemDto) {
    const newItem = {
      userId,
      name: createItemDto.name,
      quantity: createItemDto.quantity,
      bought: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    const docRef = await this.collection.add(newItem);
    const doc = await docRef.get();
    
    return {
      id: doc.id,
      ...doc.data(),
    };
  }

  async toggleBought(userId: string, id: string) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }
    
    if (doc.data()?.userId !== userId) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }
    
    const currentBought = doc.data()?.bought || false;
    await docRef.update({ bought: !currentBought });
    
    const updatedDoc = await docRef.get();
    return {
      id: updatedDoc.id,
      ...updatedDoc.data(),
    };
  }

  async deleteItem(userId: string, id: string) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    
    if (!doc.exists || doc.data()?.userId !== userId) {
      throw new NotFoundException(`Item with id ${id} not found`);
    }
    
    await docRef.delete();
    return { success: true };
  }

  async clearBought(userId: string) {
    const snapshot = await this.collection
      .where('userId', '==', userId)
      .where('bought', '==', true)
      .get();
      
    if (snapshot.empty) {
      return { success: true, count: 0 };
    }
    
    const batch = this.db.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    return { success: true, count: snapshot.size };
  }
}
