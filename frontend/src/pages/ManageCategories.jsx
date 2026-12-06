import { useEffect, useState } from 'react';
import { FiCheck, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { categoryService } from '../services/videoService';
import { errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ManageCategories() {
  const [cats, setCats] = useState(null);
  const [name, setName] = useState('');
  const [edit, setEdit] = useState(null); // {id,name}
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = () => categoryService.list({ all: true }).then(setCats).catch((e) => { toast.error(errMsg(e)); setCats([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Enter a category name');
    try { await categoryService.create({ name }); setName(''); toast.success('Category added'); load(); } catch (err) { toast.error(errMsg(err)); }
  };
  const save = async () => {
    if (!edit.name.trim()) return toast.error('Enter a category name');
    try { await categoryService.update(edit.id, { name: edit.name }); setEdit(null); toast.success('Category updated'); load(); } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async () => {
    setBusy(true);
    try { await categoryService.remove(del._id); toast.success('Category deleted'); setDel(null); load(); } catch (err) { toast.error(errMsg(err)); setDel(null); } finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="page-title">Categories</h1>
      <form className="panel row" onSubmit={add}><input className="grow" value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" aria-label="New category name" /><button className="btn btn-primary">Add category</button></form>
      <div className="panel">
        {!cats ? <div className="page-loading"><span className="spinner" /> Loading…</div> : cats.length === 0 ? <p className="muted">No categories yet.</p> : (
          <table><thead><tr><th>Name</th><th>Slug</th><th>Videos</th><th className="r">Actions</th></tr></thead><tbody>
            {cats.map((c) => (
              <tr key={c._id}>
                <td>{edit?.id === c._id ? <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus /> : c.name}</td>
                <td className="muted">{c.slug}</td><td>{c.videoCount}</td>
                <td className="r actions">
                  {edit?.id === c._id ? (<><button className="icon-btn" aria-label="Save" onClick={save}><FiCheck /></button><button className="icon-btn" aria-label="Cancel" onClick={() => setEdit(null)}><FiX /></button></>) : (<><button className="icon-btn" aria-label="Rename" onClick={() => setEdit({ id: c._id, name: c.name })}><FiEdit2 /></button><button className="icon-btn danger" aria-label="Delete" onClick={() => setDel(c)}><FiTrash2 /></button></>)}
                </td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
      <ConfirmDialog open={!!del} title="Delete category?" message={`“${del?.name}” will be removed. Categories that still contain videos cannot be deleted.`} busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
