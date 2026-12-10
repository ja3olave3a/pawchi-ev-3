import Image from '../components/atoms/Image';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import { blogs } from '../data/blogs';

function Blog() {
  return (
    <section className="page">
      <Text tipo="h1">Blog Pawchi</Text>
      <Text className="text-center">Noticias y datos curiosos del mundo de las blind boxes.</Text>
      <div className="row g-4">
        {blogs.map((blog) => (
          <div key={blog.id} className="col-12 col-md-6">
            <article className="card h-100 tarjeta">
              <Image src={blog.imagen} alt={blog.titulo} />
              <div className="card-body">
                <Text tipo="h2" className="h5">{blog.titulo}</Text>
                <Text className="small text-muted">{blog.fecha}</Text>
                <Text>{blog.resumen}</Text>
                <Link to={'/blog/' + blog.id} className="btn btn-outline-primary btn-sm">Leer más</Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Blog;
