import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { api } from './api';
import { readImage, writeImage } from './images';

export default function Screenshot({ job, value, onChange }) {
  const [saved, setSaved] = useState('');
  const [full, setFull] = useState(false);
  const key = job.clientId || job._id;
  const uri = value !== undefined ? value : saved;

  useEffect(() => {
    if (!key || !job.hasImage) return;
    (async () => {
      try {
        if (job.newImage) return setSaved(await readImage(key));
        const { image } = await api('GET', `/${job._id}/image`);
        setSaved(image);
        await writeImage(key, image);
      } catch {
        setSaved(await readImage(key)); // offline
      }
    })();
  }, [key]);

  async function pick() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
    if (res.canceled) return;
    const { uri: source, width } = res.assets[0];
    const edit = ImageManipulator.manipulate(source);
    if (width > 1080) edit.resize({ width: 1080 });
    const out = await (await edit.renderAsync()).saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
    onChange(`data:image/jpeg;base64,${out.base64}`);
  }

  const link = { color: '#4F46E5', fontWeight: '700', paddingVertical: 10 };
  return (
    <View style={{ marginTop: 14 }}>
      {!!uri && (
        <Pressable onPress={() => setFull(true)}>
          <Image source={{ uri }} style={{ height: 320, borderRadius: 14, backgroundColor: '#fff' }} resizeMode="contain" />
        </Pressable>
      )}
      {!uri && job.hasImage && value === undefined && <Text>Screenshot not saved on this phone yet.</Text>}
      <Text style={link} onPress={pick}>{uri ? 'Change screenshot' : 'Add screenshot'}</Text>
      {!!uri && <Text style={[link, { color: '#BE123C' }]} onPress={() => onChange('')}>Remove screenshot</Text>}
      <Modal visible={full} onRequestClose={() => setFull(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#000' }} onPress={() => setFull(false)}>
          {!!uri && <Image source={{ uri }} style={{ flex: 1 }} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </View>
  );
}
