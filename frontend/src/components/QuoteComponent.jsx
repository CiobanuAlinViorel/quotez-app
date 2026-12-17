import { useState, useEffect, useRef } from 'react'
import { Pencil, Trash2, X, Camera, Copy, ClipboardCheck } from 'lucide-react'
import Loader from './Loader'
import { toast } from 'react-toastify';
import { API_URL, QUOTES_URL, apiFetch } from '../config';
import { z } from 'zod';

// Definim schema de validare pentru citat
const QuoteSchema = z.object({
    quote: z.string().trim().min(5, { message: "Citatul nu poate sa aiba mai putin de 5 caractere" }),
    author: z.string().trim().min(2, { message: "Numele autorului nu poate sa aiba mai putin de 2 caractere" })
});

const QuoteComponent = ({ dark, user, blockQuote, loading, error, onQuoteUpdated, onSessionExpired }) => {
    // Aceeași regulă ca pe server; aici doar ascunde butoanele, verificarea reală este în backend
    const canModify = Boolean(user) && (!blockQuote?.user || blockQuote.user === user.id);
    const [editing, setEditing] = useState(false);
    const [loadEdit, setLoadEdit] = useState(false);
    const [errorEdit, setErrorEdit] = useState(false);
    const [newImage, setNewImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const fileInputRef = useRef(null);
    const [uploadError, setUploadError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});
    const [deleting, setDeleting] = useState(false);
    const [copying, setCopying] = useState(false);

    // ID referință pentru toast-ul de confirmare
    const deleteToastId = useRef(null);

    const [editedQuote, setEditedQuote] = useState({
        quote: '',
        author: ''
    });

    // Dacă imaginea citatului nu se încarcă, reținem care a eșuat și afișăm imaginea implicită
    const [failedImage, setFailedImage] = useState(null);
    const hasImage = blockQuote?.image && blockQuote.image !== failedImage;
    const imageUrl = `${API_URL}${hasImage ? blockQuote.image : '/uploads/quotes/default.jpg'}`;

    // Eliberează URL-ul de previzualizare când se schimbă sau când componenta dispare
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedQuote(prev => ({
            ...prev,
            [name]: value
        }));

        // Reset validation error for this field when user types
        if (validationErrors[name]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const toggleEdit = () => {
        // Asigură-te că formularul începe cu valorile actuale
        if (blockQuote) {
            setEditedQuote({
                quote: blockQuote.quote,
                author: blockQuote.author
            });
        }
        setEditing(true);
        setErrorEdit(false);
        setUploadError(''); // Resetăm erorile de upload
        setValidationErrors({});
        toast.info("Editați citatul", {
            position: "top-right",
            autoClose: 2000
        });
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            // Resetăm valoarea pentru a permite selectarea aceluiași fișier de mai multe ori
            fileInputRef.current.value = '';
            // Simulăm un click pe input-ul de fișier
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Verificare dimensiune fișier (maxim 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setUploadError('Imaginea este prea mare. Dimensiunea maximă este de 5MB.');
                toast.error('Imaginea este prea mare. Dimensiunea maximă este de 5MB.', {
                    position: "top-right",
                    autoClose: 5000
                });
                return;
            }

            // Verificare tip fișier
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                setUploadError('Tip de fișier nepermis. Încarcă o imagine JPG, PNG, WEBP sau GIF.');
                toast.error('Tip de fișier nepermis. Încarcă o imagine JPG, PNG, WEBP sau GIF.', {
                    position: "top-right",
                    autoClose: 5000
                });
                return;
            }

            setNewImage(file);
            setUploadError(''); // Resetăm erorile dacă totul e OK

            // Creează URL pentru previzualizare
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);

            toast.info('Imagine nouă selectată', {
                position: "top-right",
                autoClose: 2000
            });
        }
    };

    const cancelImageEdit = () => {
        setPreviewUrl('');
        setNewImage(null);
        setUploadError('');

        toast.info('Modificarea imaginii a fost anulată', {
            position: "top-right",
            autoClose: 2000
        });
    };

    const validateQuote = () => {
        try {
            QuoteSchema.parse(editedQuote);
            setValidationErrors({});
            return true;
        } catch (error) {
            if (error instanceof z.ZodError) {
                const errors = {};
                error.issues.forEach(err => {
                    const path = err.path[0];
                    errors[path] = err.message;

                    // Afișăm fiecare eroare ca un toast
                    toast.error(`${err.message}`, {
                        position: "top-right",
                        autoClose: 5000
                    });
                });
                setValidationErrors(errors);
            }
            return false;
        }
    };

    const handleEdit = async () => {
        if (!blockQuote || !blockQuote._id) {
            console.error("Nu există un citat pentru editare");
            toast.error("Nu există un citat pentru editare", {
                position: "top-right",
                autoClose: 5000
            });
            return;
        }

        // Validăm datele înainte de a face request-ul
        if (!validateQuote()) {
            return;
        }

        setLoadEdit(true);
        setUploadError('');

        try {
            let res;

            if (newImage) {
                // Dacă există o nouă imagine, folosim FormData
                const formData = new FormData();
                formData.append('quote', editedQuote.quote);
                formData.append('author', editedQuote.author);
                formData.append('authorImage', newImage);

                // Folosim endpoint-ul dedicat pentru upload
                res = await apiFetch(`${QUOTES_URL}/${blockQuote._id}`, {
                    method: 'PUT',
                    body: formData,
                });
            } else {
                // Dacă nu există o nouă imagine, folosim JSON normal
                res = await apiFetch(`${QUOTES_URL}/${blockQuote._id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(editedQuote),
                });
            }

            // Verificăm răspunsul
            const contentType = res.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const responseData = await res.json();

                if (res.status === 401) onSessionExpired();
                if (!res.ok) {
                    throw new Error(responseData.message || 'Failed to edit quote');
                }

                // Resetăm starea de editare a imaginii
                setPreviewUrl('');
                setNewImage(null);
                setErrorEdit(false);
                // Închidem formularul doar la succes, ca textul să nu se piardă la eroare
                setEditing(false);

                // Apelează funcția pentru a actualiza starea din componenta părinte
                if (onQuoteUpdated) {
                    onQuoteUpdated(responseData);
                }

                // Afișăm un toast de succes
                toast.success("Citatul a fost actualizat cu succes!", {
                    position: "top-right",
                    autoClose: 3000
                });
            } else {
                throw new Error('Răspuns neașteptat de la server');
            }
        } catch (error) {
            setErrorEdit(true);
            setUploadError(error.message || "A apărut o eroare la editare");
            console.error("Eroare la editare:", error.message);

            // Afișăm un toast de eroare
            toast.error(`Eroare la editare: ${error.message || "A apărut o eroare"}`, {
                position: "top-right",
                autoClose: 5000
            });
        } finally {
            setLoadEdit(false);
        }
    };

    const handleCancel = () => {
        setEditing(false);
        setPreviewUrl('');
        setNewImage(null);
        setUploadError('');
        setValidationErrors({});

        toast.info("Editarea a fost anulată", {
            position: "top-right",
            autoClose: 2000
        });
    };

    const copyQuote = async () => {
        if (!blockQuote) return;

        const TextToCopy = `"${blockQuote.quote}" — ${blockQuote.author}`;
        try {

            await navigator.clipboard.writeText(TextToCopy);

            setCopying(true);

            toast.success("Citat copiat in clipboard", {
                position: "top-right",
                autoClose: 2000
            })


        } catch (error) {
            console.error("Eroare la copierea citatului:", error)

            toast.error("Nu s-a putut copia citatul. Incearca din nou.", {
                position: "top-right",
                autoClose: 3000
            })
        }
    }

    // Resetează starea de copiere după 5000 ms (5 secunde)
    useEffect(() => {
        if (copying) {
            const timer = setTimeout(() => {
                setCopying(false);
            }, 5000); // Modificat de la 2000 la 5000 ms
            return () => clearTimeout(timer);
        }
    }, [copying]);

    // Funcție pentru confirmarea ștergerii
    const confirmDelete = () => {
        if (!blockQuote || !blockQuote._id || deleting) return;

        // Opțiunile pentru toast-ul de confirmare
        const toastOptions = {
            position: "top-center",
            autoClose: false,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: false,
            progress: undefined,
            closeButton: false,
        };

        // Crează conținutul toast-ului
        const Msg = () => (
            <div className="confirm-toast">
                <div className="font-bold mb-2">Confirmare ștergere</div>
                <p className="mb-4">Ești sigur că vrei să ștergi acest citat?</p>
                <div className="flex justify-between">
                    <button
                        onClick={() => {
                            // Închide toast-ul și execută ștergerea
                            toast.dismiss(deleteToastId.current);
                            handleDelete();
                        }}
                        className="bg-red-500 hover:bg-red-700 text-white px-3 py-1 rounded"
                    >
                        Da, șterge
                    </button>
                    <button
                        onClick={() => {
                            // Doar închide toast-ul
                            toast.dismiss(deleteToastId.current);
                            setDeleting(false);
                        }}
                        className="bg-gray-500 hover:bg-gray-700 text-white px-3 py-1 rounded"
                    >
                        Anulare
                    </button>
                </div>
            </div>
        );

        // Afișează toast-ul și păstrează ID-ul
        setDeleting(true);
        deleteToastId.current = toast.warning(<Msg />, toastOptions);
    };

    // Funcție pentru ștergerea propriu-zisă
    const handleDelete = async () => {
        if (!blockQuote || !blockQuote._id) return;

        try {
            const res = await apiFetch(`${QUOTES_URL}/${blockQuote._id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!res.ok) {
                if (res.status === 401) onSessionExpired();
                const { message } = await res.json();
                throw new Error(message || 'Failed to delete quote');
            }

            // Notifică componenta părinte să reîncarce datele
            if (onQuoteUpdated) {
                onQuoteUpdated(null);
            }

            // Afișăm un toast de succes 
            toast.success("Citatul a fost șters cu succes!", {
                position: "top-right",
                autoClose: 2000
            });

        } catch (error) {
            console.error(error.message);

            // Afișăm un toast de eroare
            toast.error(`Eroare la ștergere: ${error.message || "A apărut o eroare"}`, {
                position: "top-right",
                autoClose: 5000
            });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className={`max-w-2xl p-6  rounded-lg shadow-lg w-[350px] h-[300px] overflow-auto ${dark ? "bg-gray-900 text-white" : "bg-white"}`}>
            {/* Input ascuns pentru încărcarea imaginii */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                aria-label="Selectează o imagine"
            />

            {loading ? (
                <Loader />
            ) : error ? (
                <p className="text-red-500">Error loading quote. Please try again later.</p>
            ) : editing ? (
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-semibold mb-4">Edit Quote</h2>

                    {/* Imagine cu opțiuni de editare */}
                    <div className="relative mb-4 group">
                        <img
                            src={previewUrl || imageUrl}
                            alt={blockQuote.author}
                            className="w-20 h-20 rounded-full object-cover border-2 border-gray-300 shadow-md mx-auto cursor-pointer transition-all duration-300 hover:opacity-80"
                            onClick={triggerFileInput}
                            onError={() => !previewUrl && setFailedImage(blockQuote.image)}
                        />
                        <div
                            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
                            onClick={triggerFileInput}
                        >
                            <Camera className="text-white bg-black/50 p-1 rounded-full" size={24} />
                        </div>
                        {previewUrl && (
                            <button
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                                onClick={cancelImageEdit}
                                aria-label="Anulează schimbarea imaginii"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Afișare erori upload */}
                    {uploadError && (
                        <p className="text-red-500 text-sm mb-2">{uploadError}</p>
                    )}

                    <textarea
                        className={`border ${validationErrors.quote ? 'border-red-500' : 'border-gray-300'} rounded-lg p-4 mb-4 w-full`}
                        name="quote"
                        value={editedQuote.quote || ''}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Introdu citatul aici..."
                    ></textarea>
                    {validationErrors.quote && (
                        <p className="text-red-500 text-sm -mt-3 mb-2 w-full text-left">{validationErrors.quote}</p>
                    )}

                    <input
                        type="text"
                        name="author"
                        className={`border ${validationErrors.author ? 'border-red-500' : 'border-gray-300'} rounded-lg p-4 mb-4 w-full`}
                        value={editedQuote.author || ''}
                        onChange={handleChange}
                        placeholder="Nume autor"
                    />
                    {validationErrors.author && (
                        <p className="text-red-500 text-sm -mt-3 mb-2 w-full text-left">{validationErrors.author}</p>
                    )}

                    {errorEdit && (
                        <p className="text-red-500 mb-4">An error occurred while editing. Please try again.</p>
                    )}
                    <div className='flex justify-center gap-5 items-center mt-4'>
                        <button
                            className="bg-blue-900 text-white px-4 py-2 rounded-lg transition duration-300 ease-initial hover:bg-blue-700 disabled:bg-blue-300"
                            onClick={handleEdit}
                            disabled={loadEdit}
                        >
                            {loadEdit ? <Loader /> : <span>Save Changes</span>}
                        </button>

                        <button
                            className="bg-red-900 text-white px-4 py-2 rounded-lg transition duration-300 ease-initial hover:bg-red-700 disabled:bg-red-300"
                            onClick={handleCancel}
                            disabled={loadEdit}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : blockQuote ? (
                <div className="text-center flex flex-col items-center justify-between h-full">
                    <div className="image-container mb-4">
                        <img
                            src={imageUrl}
                            alt={blockQuote.author}
                            className="w-25 h-25 rounded-full object-cover border-2 border-gray-300 shadow-md mx-auto"
                            onError={() => setFailedImage(blockQuote.image)}
                        />
                    </div>
                    <div className="quote-content flex flex-col justify-center">
                        <h2 className="text-xl italic mb-3">"{blockQuote.quote}"</h2>
                        <p className="text-right font-semibold">— {blockQuote.author}</p>
                    </div>
                    <div className='flex justify-center gap-5 items-center mt-4'>
                        {canModify && (
                            <button
                                className='text-blue-800 hover:text-blue-600 cursor-pointer transition duration-200 ease-linear hover:shadow-md hover:shadow-blue-800 p-2 rounded-md'
                                onClick={toggleEdit}
                                aria-label="Editează citatul"
                            >
                                <Pencil />
                            </button>
                        )}
                        <button
                            className={`text-green-800 hover:text-green-600 cursor-pointer transition duration-200 ease-linear hover:shadow-md hover:shadow-green-800 p-2 rounded-md`}
                            onClick={copyQuote}
                            aria-label="Copiază citatul"
                        >
                            {copying ? <ClipboardCheck /> : <Copy />}
                        </button>
                        {canModify && (
                            <button
                                className={`text-red-800 hover:text-red-600 cursor-pointer transition duration-200 ease-linear hover:shadow-md hover:shadow-red-800 p-2 rounded-md ${deleting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                onClick={confirmDelete}
                                aria-label="Șterge citatul"
                                disabled={deleting}
                            >
                                <Trash2 />
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <p>No quotes available. Try adding some!</p>
            )}
        </div>
    )
}

export default QuoteComponent