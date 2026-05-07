export type DestinationItem = {
  id: string;
  nama: string;
  kategori: string;
  deskripsi: string;
  fasilitas: string[];
  lokasi: string;
  kecamatan: string;
  hargaTiket: number;
  jamOperasional: string;
  gambar: string;
  status: "aktif" | "nonaktif";
};

export type RecommendationResult = DestinationItem & {
  score: number;
  percentage: number;
};

const stopwords = [
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "dengan",
  "atau",
  "pada",
  "adalah",
  "ini",
  "itu",
  "sebagai",
  "dalam",
  "ingin",
  "saya",
  "wisata",
  "tempat",
  "destinasi",
  "ada",
  "yang",
];

export function preprocessText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopwords.includes(word));
}

export function destinationToText(destination: DestinationItem): string {
  return [
    destination.nama,
    destination.kategori,
    destination.deskripsi,
    destination.fasilitas?.join(" ") || "",
    destination.lokasi,
    destination.kecamatan,
  ].join(" ");
}

export function calculateTF(tokens: string[]) {
  const tf: Record<string, number> = {};

  tokens.forEach((token) => {
    tf[token] = (tf[token] || 0) + 1;
  });

  Object.keys(tf).forEach((term) => {
    tf[term] = tf[term] / tokens.length;
  });

  return tf;
}

export function calculateIDF(documents: string[][]) {
  const idf: Record<string, number> = {};
  const totalDocs = documents.length;
  const terms = new Set(documents.flat());

  terms.forEach((term) => {
    const docsContainingTerm = documents.filter((doc) =>
      doc.includes(term),
    ).length;

    idf[term] = Math.log(totalDocs / (1 + docsContainingTerm)) + 1;
  });

  return idf;
}

export function calculateTFIDF(
  tf: Record<string, number>,
  idf: Record<string, number>,
) {
  const tfidf: Record<string, number> = {};

  Object.keys(tf).forEach((term) => {
    tfidf[term] = tf[term] * (idf[term] || 0);
  });

  return tfidf;
}

export function cosineSimilarity(
  vectorA: Record<string, number>,
  vectorB: Record<string, number>,
) {
  const terms = new Set([...Object.keys(vectorA), ...Object.keys(vectorB)]);

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  terms.forEach((term) => {
    const a = vectorA[term] || 0;
    const b = vectorB[term] || 0;

    dotProduct += a * b;
    magnitudeA += a * a;
    magnitudeB += b * b;
  });

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

export function getRecommendationsByUserInput(
  userInput: string,
  allDestinations: DestinationItem[],
  topN = 5,
): RecommendationResult[] {
  const activeDestinations = allDestinations.filter(
    (item) => item.status === "aktif",
  );

  const destinationDocuments = activeDestinations.map((item) =>
    preprocessText(destinationToText(item)),
  );

  const userTokens = preprocessText(userInput);

  const allDocuments = [userTokens, ...destinationDocuments];
  const idf = calculateIDF(allDocuments);

  const userTF = calculateTF(userTokens);
  const userVector = calculateTFIDF(userTF, idf);

  const results = activeDestinations
    .map((item) => {
      const tokens = preprocessText(destinationToText(item));
      const tf = calculateTF(tokens);
      const vector = calculateTFIDF(tf, idf);
      const score = cosineSimilarity(userVector, vector);

      return {
        ...item,
        score,
        percentage: Number((score * 100).toFixed(2)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return results;
}
