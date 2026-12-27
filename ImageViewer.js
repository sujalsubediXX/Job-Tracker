import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { api } from './api';
import { readImage, writeImage } from './images';

export default function ImageViewer({ job, onClose }) {
    const [images, setImages] = useState(null);
    const { height } = useWindowDimensions();

    useEffect(() => {
        const key = job.clientId || job._id;
        (async () => {
            let data = '';
            try {
                if (job.newImage) data = await readImage(key);
                else {
                    data = (await api('GET', `/${job._id}/image`)).image;
                    await writeImage(key, data);
                }
            } catch {
                data = await readImage(key).catch(() => ''); // offline
            }
            setImages(data.split('\n').filter(Boolean));
        })();
    }, []);

    return (
        <Modal transparent animationType="fade" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: '#000D', paddingTop: 48, paddingHorizontal: 16 }}>
                <Pressable onPress={onClose} style={{ alignSelf: 'flex-end', padding: 12 }}>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Close</Text>
                </Pressable>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 12 }}>{job.company}</Text>
                <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 32 }}>
                    {!images && <Text style={{ color: '#fff' }}>Loading…</Text>}
                    {images?.length === 0 && <Text style={{ color: '#fff' }}>Not saved on this phone. Connect and try again.</Text>}
                    {images?.map((uri, i) => (
                        <Image key={i} source={{ uri }} style={{ height: height * 0.65 }} resizeMode="contain" />
                    ))}
                </ScrollView>
            </View>
        </Modal>
    );
}