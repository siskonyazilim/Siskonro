/**
 * Referans projesi detay sayfası.
 * İçerik yerel JSON'dan gelir (messages/referencesPage/projects.json); Strapi'ye istek atılmaz.
 * Adresteki kısa ad TR/EN/RO hangisi olursa olsun aynı projeye çözülür.
 */
import { notFound } from 'next/navigation';
import { findProjectBySlug } from '../projectData';
import ProjectDetailClient from './ProjectDetailClient';

export default async function ReferenceProjectPage({ params }) {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) notFound();

  return <ProjectDetailClient projectId={project.id} />;
}
