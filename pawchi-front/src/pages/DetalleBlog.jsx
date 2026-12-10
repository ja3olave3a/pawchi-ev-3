import { useParams } from 'react-router-dom';
import Image from '../components/atoms/Image';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import { buscarBlog } from '../data/blogs';

function DetalleBlog() {
  const { id } = useParams();
  const blog = buscarBlog(id);

  if (!blog) {
    return (
      <section className="page">
        <Text tipo="h1">Artículo no encontrado</Text>
        <Link to="/blog">Volver al blog</Link>
      </section>
    );
  }

  return (
    <article className="page">
      <Text tipo="h1">{blog.titulo}</Text>
      <Text className="text-center text-muted">{blog.fecha}</Text>
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <Image src={blog.imagen} alt={blog.titulo} className="img img-blog" />
          {blog.texto.map((parrafo) => (
            <Text key={parrafo} className="mt-3">{parrafo}</Text>
          ))}
          <Link to="/blog" className="btn btn-outline-primary">Volver al blog</Link>
        </div>
      </div>
    </article>
  );
}

export default DetalleBlog;
