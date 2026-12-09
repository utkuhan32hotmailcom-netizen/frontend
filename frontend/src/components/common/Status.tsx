// Her istek üç durumdan birinde olabilir; kullanıcı hiçbirinde boş bir sayfaya bakmaz.

export function Loading() {
  return (
    <p className="durum" role="status">
      Yükleniyor…
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="mesaj mesaj-hata" role="alert">
      {message}
    </p>
  );
}
