import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { api } from './api';
import { readImage, writeImage } from './images';

export default function Screenshot({ job, value, onChange }) {
  const [saved, setSaved] = useState('');
  const [full, setFull] = useState('');
  const key = job.clientId || job._id;
  // up to two images, kept in one field separated by a new line
  const list = (value !== undefined ? value : saved).split('\n').filter(Boolean);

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
    onChange([...list, `data:image/jpeg;base64,${out.base64}`].join('\n'));
  }

  const link = { color: '#4F46E5', fontWeight: '700', paddingVertical: 10 };
  return (
    <View style={{ marginTop: 14 }}>
      {list.map((uri, i) => (
        <View key={i}>
          <Pressable onPress={() => setFull(uri)}>
            <Image source={{ uri }} style={{ height: 300, borderRadius: 14, backgroundColor: '#fff' }} resizeMode="contain" />
          </Pressable>
          <Text style={[link, { color: '#BE123C' }]}
            onPress={() => onChange(list.filter((_, n) => n !== i).join('\n'))}>Remove screenshot {i + 1}</Text>
        </View>
      ))}
      {!list.length && job.hasImage && value === undefined && <Text>Screenshot not saved on this phone yet.</Text>}
      {list.length < 2 && <Text style={link} onPress={pick}>Add screenshot ({list.length}/2)</Text>}
      <Modal visible={!!full} onRequestClose={() => setFull('')}>
        <Pressable style={{ flex: 1, backgroundColor: '#000' }} onPress={() => setFull('')}>
          {!!full && <Image source={{ uri: full }} style={{ flex: 1 }} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </View>
  );
}