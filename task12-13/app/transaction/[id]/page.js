import Editor from "../../Editor";
export default async function Details({ params }) {
  const { id } = await params;
  return <Editor key={id} id={id} />;
}
