import RNFS from '@dr.pogodin/react-native-fs';

const PHOTOS_DIR = `${RNFS.DocumentDirectoryPath}/cooknote_photos`;

function stripFileScheme(uri: string): string {
  return uri.startsWith('file://') ? uri.slice(7) : uri;
}

export async function persistPhotoToDocuments(
  sourceUri: string,
): Promise<string> {
  const dirExists = await RNFS.exists(PHOTOS_DIR);
  if (!dirExists) {
    await RNFS.mkdir(PHOTOS_DIR);
  }

  const cleanSource = stripFileScheme(sourceUri);
  const extMatch = cleanSource.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch?.[1] ?? 'jpg';
  const fileName = `photo_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  const destinationPath = `${PHOTOS_DIR}/${fileName}`;

  if (cleanSource.startsWith('content://') || sourceUri.startsWith('content://')) {
    await RNFS.copyFile(sourceUri, destinationPath);
  } else {
    await RNFS.copyFile(cleanSource, destinationPath);
  }

  return `file://${destinationPath}`;
}
