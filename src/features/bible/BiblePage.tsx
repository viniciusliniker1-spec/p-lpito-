import { Link, useParams } from "react-router-dom";
import { bibleBooks } from "../../services/bible";
import { BookPicker, ChapterPicker } from "./BookPicker";
import { Reader } from "./Reader";

export default function BiblePage() {
  const { livro, capitulo } = useParams();
  if (!livro) return <BookPicker />;

  const book = bibleBooks.find((b) => b.osis.toLowerCase() === livro.toLowerCase());
  if (!book) {
    return (
      <section className="page">
        <h1>Livro não encontrado</h1>
        <Link className="btn mt-4" to="/biblia">Ver todos os livros</Link>
      </section>
    );
  }
  if (!capitulo) return <ChapterPicker book={book} />;

  const chapter = Number.parseInt(capitulo, 10);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return <ChapterPicker book={book} />;
  }
  return <Reader book={book} chapter={chapter} />;
}
