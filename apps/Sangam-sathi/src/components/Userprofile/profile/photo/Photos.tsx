import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  DialogTitle,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
  Chip,
  IconButton,
  CircularProgress,
  Paper,
  Alert,
} from "@mui/material";
import {
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  CloudUpload as UploadIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { toast } from "../../../../utils/toast";
import axios from "axios";
import { get } from "../../../api/authHooks";
import {
  useGetMemberDetails,
  useUpdateProfile,
} from "../../../api/User";
import TokenService from "../../../token/tokenService";
import {
  clearDraftPhotos,
  clearDraftPrimaryId,
  deleteDraftPhoto,
  getDraftPhotos,
  getDraftPrimaryId,
  saveDraftPhotos,
  setDraftPrimaryId,
} from "../../../../utils/photoDraftStorage";

const uploadSingleToImageKit = async (file: File, username?: string): Promise<string> => {
  // 1. Get fresh signature for this file from backend
  const authRes: any = await get("/image-kit-auth");
  const { signature, expire, token, publicKey } = authRes?.data || authRes;
  if (!signature || !expire || !token) {
    throw new Error("Missing ImageKit authorization credentials from server");
  }

  // 2. Prepare form data
  const data = new FormData();
  data.append("file", file);
  data.append("fileName", `${username || "photo"}_${Date.now()}_${file.name.replace(/\s+/g, "_")}`);
  data.append("publicKey", publicKey || (import.meta as any).env.VITE_IMAGEKIT_PUBLIC_KEY);
  data.append("signature", signature);
  data.append("expire", expire);
  data.append("token", token);
  data.append("folder", "/profile-images");

  // 3. Upload to ImageKit API
  const uploadRes = await axios.post(
    "https://upload.imagekit.io/api/v1/files/upload",
    data
  );

  if (uploadRes.data && uploadRes.data.url) {
    return uploadRes.data.url;
  }
  throw new Error("No URL returned from ImageKit");
};

interface GalleryItem {
  id: string;
  url: string;
  file?: File;
  isLocal: boolean;
}

const Photos: React.FC = () => {
  const registerNo = TokenService.getRegistrationNo();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: userProfile, refetch: getMember, isLoading } = useGetMemberDetails(registerNo);
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [primaryId, setPrimaryId] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState<string>("");
  const [uploadErrors, setUploadErrors] = useState<{ fileName: string; reason: string }[]>([]);
  const [deleteTargetIndex, setDeleteTargetIndex] = useState<number | null>(null);

  const galleryItemsRef = useRef<GalleryItem[]>([]);
  galleryItemsRef.current = galleryItems;

  useEffect(() => {
    return () => {
      galleryItemsRef.current.forEach((item) => {
        if (item.isLocal) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, []);

  // Initialize photo list from profile and restore any unsaved local drafts from IndexedDB
  useEffect(() => {
    if (!userProfile) return;
    let cancelled = false;

    const loadGallery = async () => {
      const existingImages: string[] = Array.isArray(userProfile.images) && userProfile.images.length > 0
        ? userProfile.images
        : userProfile.image ? [userProfile.image] : [];

      const remoteItems: GalleryItem[] = existingImages.map((url, idx) => ({
        id: `remote-${idx}-${url}`,
        url,
        isLocal: false,
      }));

      const drafts = await getDraftPhotos(registerNo || "");
      const localItems: GalleryItem[] = drafts.map((draft) => ({
        id: draft.id,
        url: URL.createObjectURL(draft.file),
        file: draft.file,
        isLocal: true,
      }));

      if (cancelled) {
        localItems.forEach((item) => URL.revokeObjectURL(item.url));
        return;
      }

      galleryItemsRef.current.forEach((item) => {
        if (item.isLocal) {
          URL.revokeObjectURL(item.url);
        }
      });

      const merged = [...remoteItems, ...localItems];
      const savedPrimaryId = getDraftPrimaryId(registerNo || "");
      const restoredPrimary =
        merged.find((item) => item.id === savedPrimaryId) ||
        merged.find((item) => !item.isLocal && item.url === userProfile.image) ||
        merged[0];

      setGalleryItems(merged);
      setPrimaryId(restoredPrimary?.id || "");
    };

    loadGallery();

    return () => {
      cancelled = true;
    };
  }, [userProfile, registerNo]);

  const handleSelectFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    // Clear input so same files can be re-selected if user wants
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setUploadErrors([]);

    const validItems: GalleryItem[] = [];
    const failedList: { fileName: string; reason: string }[] = [];

    fileList.forEach((file, index) => {
      if (!file.type.match(/^image\//)) {
        failedList.push({
          fileName: file.name,
          reason: `Invalid format (${file.type || "unknown"}). Only images are supported.`,
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        failedList.push({
          fileName: file.name,
          reason: `Size ${(file.size / (1024 * 1024)).toFixed(1)}MB exceeds 10MB limit.`,
        });
        return;
      }

      validItems.push({
        id: `local-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
        url: URL.createObjectURL(file),
        file,
        isLocal: true,
      });
    });

    if (validItems.length > 0) {
      if (registerNo) {
        await saveDraftPhotos(
          validItems.map((item) => ({
            id: item.id,
            registerNo,
            file: item.file!,
            createdAt: Date.now(),
          }))
        );
      }

      setGalleryItems((prev) => {
        const next = [...prev, ...validItems];
        if (!primaryId && next.length > 0) {
          setPrimaryId(next[0].id);
          if (registerNo) setDraftPrimaryId(registerNo, next[0].id);
        }
        return next;
      });

      toast.success(`Added ${validItems.length} photo(s) for preview. Click 'Upload & Save' to upload and save.`);
    }

    if (failedList.length > 0) {
      setUploadErrors(failedList);
      failedList.forEach((item) => {
        toast.error(`"${item.fileName}": ${item.reason}`, { autoClose: 6000 });
      });
    }
  };

  const handleSetPrimary = (id: string) => {
    setPrimaryId(id);
    if (registerNo) {
      setDraftPrimaryId(registerNo, id);
    }
    const hasPending = galleryItems.some((item) => item.isLocal);
    toast.success(`Marked as primary profile photo. Remember to click '${hasPending ? "Upload & Save" : "Save Changes"}'.`);
  };

  const handlePromptDelete = (index: number) => {
    setDeleteTargetIndex(index);
  };

  const handleConfirmDelete = async () => {
    if (deleteTargetIndex === null) return;
    const removedItem = galleryItems[deleteTargetIndex];
    const updatedList = galleryItems.filter((_, idx) => idx !== deleteTargetIndex);

    setDeleteTargetIndex(null);

    if (removedItem?.isLocal) {
      URL.revokeObjectURL(removedItem.url);
      await deleteDraftPhoto(removedItem.id);
      setGalleryItems(updatedList);

      if (primaryId === removedItem.id) {
        const fallbackId = updatedList[0]?.id || "";
        setPrimaryId(fallbackId);
        if (registerNo) setDraftPrimaryId(registerNo, fallbackId);
      }

      toast.success("Photo removed from preview.");
      return;
    }

    // Old (already saved) photo: delete permanently from DB immediately
    setGalleryItems(updatedList);

    const remainingRemote = updatedList.filter((item) => !item.isLocal);
    const nextPrimaryId =
      primaryId === removedItem?.id ? (updatedList[0]?.id || "") : primaryId;

    if (primaryId === removedItem?.id) {
      setPrimaryId(nextPrimaryId);
      if (registerNo) setDraftPrimaryId(registerNo, nextPrimaryId);
    }

    const remotePrimaryItem =
      remainingRemote.find((item) => item.id === nextPrimaryId) || remainingRemote[0];

    updateProfile(
      {
        registerNo,
        image: remotePrimaryItem?.url || "",
        images: remainingRemote.map((item) => item.url),
        image_verification: "pending",
      },
      {
        onSuccess: () => {
          toast.success("Old photo deleted permanently.");
          getMember();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to delete photo from profile");
          getMember();
        },
      }
    );
  };

  const handleSaveAll = async () => {
    if (galleryItems.length === 0) {
      toast.error("Please add at least one profile photo");
      return;
    }

    const pendingItems = galleryItems.filter((item) => item.isLocal && item.file);
    const uploadedUrlById = new Map<string, string>();

    if (pendingItems.length > 0) {
      setIsUploading(true);
      setUploadErrors([]);
      setUploadProgressMsg(`Uploading ${pendingItems.length} photo(s) to ImageKit...`);

      try {
        const uploadedUrls = await Promise.all(
          pendingItems.map((item) =>
            uploadSingleToImageKit(item.file!, userProfile?.registration_no)
          )
        );

        pendingItems.forEach((item, idx) => {
          uploadedUrlById.set(item.id, uploadedUrls[idx]);
          URL.revokeObjectURL(item.url);
        });
      } catch (err: any) {
        const errorMsg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Upload failed";
        setUploadErrors([{ fileName: "ImageKit Upload", reason: errorMsg }]);
        toast.error(`Upload failed: ${errorMsg}`, { autoClose: 6000 });
        return;
      } finally {
        setIsUploading(false);
        setUploadProgressMsg("");
      }
    }

    const finalItems: GalleryItem[] = galleryItems.map((item) =>
      uploadedUrlById.has(item.id)
        ? { id: item.id, url: uploadedUrlById.get(item.id)!, isLocal: false }
        : item
    );

    setGalleryItems(finalItems);

    const finalImages = finalItems.map((item) => item.url);
    const primaryItem = finalItems.find((item) => item.id === primaryId) || finalItems[0];
    const finalPrimary = primaryItem?.url || "";

    updateProfile(
      {
        registerNo,
        image: finalPrimary,
        images: finalImages,
        image_verification: "pending",
      },
      {
        onSuccess: async () => {
          if (registerNo) {
            await clearDraftPhotos(registerNo);
            clearDraftPrimaryId(registerNo);
          }
          toast.success("Profile photos updated successfully");
          getMember();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to update profile photos");
        },
      }
    );
  };

  const hasPendingUploads = galleryItems.some((item) => item.isLocal);

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress sx={{ color: "#0F172A" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: { xs: 1, md: 3 }, px: { xs: 1, sm: 2 } }}>
      {/* Header Info */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: "6px",
          border: "1px solid #e2e8f0",
          backgroundColor: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "1.15rem" }}>
              Profile Photo Gallery
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5, fontSize: "0.85rem" }}>
              Upload multiple photos of the bride/groom. Choose your primary photo to display on search results and profile cards.
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleSelectFiles}
              accept="image/*"
              multiple
              style={{ display: "none" }}
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isUpdating}
              sx={{
                borderColor: "#0F172A",
                color: "#0F172A",
                borderRadius: "4px",
                fontWeight: 600,
                textTransform: "none",
                fontSize: "0.85rem",
                "&:hover": {
                  borderColor: "#1e293b",
                  backgroundColor: "rgba(15, 23, 42, 0.05)",
                },
              }}
            >
              Add Photos
            </Button>

            <Button
              variant="contained"
              onClick={handleSaveAll}
              disabled={isUpdating || isUploading || galleryItems.length === 0}
              sx={{
                backgroundColor: "#0F172A",
                color: "#ffffff",
                borderRadius: "4px",
                fontWeight: 600,
                textTransform: "none",
                fontSize: "0.85rem",
                "&:hover": { backgroundColor: "#1e293b" },
              }}
            >
              {isUploading ? "Uploading..." : isUpdating ? "Saving..." : hasPendingUploads ? "Upload & Save" : "Save Changes"}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Uploading progress notification */}
      {isUploading && (
        <Alert
          severity="info"
          icon={<CircularProgress size={18} sx={{ color: "#0284c7" }} />}
          sx={{ mb: 2.5, borderRadius: "6px" }}
        >
          {uploadProgressMsg || "Uploading photos to ImageKit... Please wait."}
        </Alert>
      )}

      {/* Upload errors list */}
      {uploadErrors.length > 0 && (
        <Alert
          severity="error"
          onClose={() => setUploadErrors([])}
          sx={{ mb: 2.5, borderRadius: "6px" }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
            {uploadErrors.length} photo(s) failed to upload:
          </Typography>
          <Box component="ul" sx={{ pl: 2.5, m: 0, fontSize: "0.85rem" }}>
            {uploadErrors.map((err, i) => (
              <li key={i}>
                <strong>{err.fileName}</strong>: {err.reason}
              </li>
            ))}
          </Box>
        </Alert>
      )}

      {/* Gallery Grid */}
      {galleryItems.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: "center",
            borderRadius: "6px",
            border: "2px dashed #cbd5e1",
            backgroundColor: "#f8fafc",
            cursor: "pointer",
            transition: "all 0.2s ease",
            "&:hover": {
              borderColor: "#0F172A",
              backgroundColor: "#f1f5f9",
            },
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon sx={{ fontSize: 48, color: "#94a3b8", mb: 1 }} />
          <Typography variant="h6" sx={{ color: "#475569", fontWeight: 600, fontSize: "1rem" }}>
            No photos added yet
          </Typography>
          <Typography variant="body2" sx={{ color: "#94a3b8", mt: 0.5 }}>
            Click here to select and upload multiple portrait photos at once (Max size 10MB per image)
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(3, 1fr)",
              sm: "repeat(4, 1fr)",
              md: "repeat(5, 1fr)",
              lg: "repeat(6, 1fr)",
            },
            gap: 2,
            width: "100%",
          }}
        >
          {galleryItems.map((item, idx) => {
            const isPrimary = primaryId === item.id;

            return (
              <Box
                key={item.id}
                sx={{
                  position: "relative",
                  aspectRatio: "1 / 1",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: isPrimary ? "3px solid #0F172A" : "1px solid #cbd5e1",
                  boxShadow: isPrimary ? "0 4px 12px rgba(15, 23, 42, 0.2)" : "0 1px 3px rgba(0,0,0,0.08)",
                  backgroundColor: "#f1f5f9",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  },
                }}
              >
                <img
                  src={item.url}
                  alt={`Photo ${idx + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />

                {/* Primary Photo Badge */}
                {isPrimary && (
                  <Chip
                    icon={<StarIcon sx={{ fontSize: "12px !important", color: "#ffffff !important" }} />}
                    label="Primary"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 6,
                      left: 6,
                      backgroundColor: "#0F172A",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.65rem",
                      height: 20,
                      borderRadius: "4px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                      zIndex: 2,
                    }}
                  />
                )}

                {/* Pending Local Preview Badge */}
                {item.isLocal && (
                  <Chip
                    label="New"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: isPrimary ? 30 : 6,
                      left: 6,
                      backgroundColor: "#0284c7",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.62rem",
                      height: 18,
                      borderRadius: "4px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
                      zIndex: 2,
                    }}
                  />
                )}

                {/* Cross / Delete Icon on Top-Right Side of Image */}
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePromptDelete(idx);
                  }}
                  disabled={isUploading || isUpdating}
                  sx={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    backgroundColor: "rgba(15, 23, 42, 0.75)",
                    color: "#ffffff",
                    width: 26,
                    height: 26,
                    p: 0,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: "#ef4444",
                      color: "#ffffff",
                      transform: "scale(1.1)",
                    },
                    boxShadow: "0 2px 4px rgba(0,0,0,0.35)",
                    zIndex: 2,
                  }}
                  title="Remove photo"
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>

                {/* Bottom Action for Non-Primary Photos */}
                {!isPrimary && (
                  <Box
                    onClick={() => handleSetPrimary(item.id)}
                    sx={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      py: 0.5,
                      px: 0.5,
                      backgroundColor: "rgba(15, 23, 42, 0.72)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.5,
                      transition: "background-color 0.2s ease",
                      "&:hover": { backgroundColor: "rgba(15, 23, 42, 0.95)" },
                      zIndex: 2,
                    }}
                    title="Click to make primary profile photo"
                  >
                    <StarBorderIcon sx={{ fontSize: 13, color: "#ffffff" }} />
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#ffffff",
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        userSelect: "none",
                      }}
                    >
                      Set Primary
                    </Typography>
                  </Box>
                )}
              </Box>
            );
          })}

          {/* Add More Photo Tile in Grid */}
          <Box
            onClick={() => !isUploading && fileInputRef.current?.click()}
            sx={{
              aspectRatio: "1 / 1",
              borderRadius: "8px",
              border: "2px dashed #cbd5e1",
              backgroundColor: "#f8fafc",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: isUploading ? "not-allowed" : "pointer",
              transition: "all 0.2s ease",
              "&:hover": {
                borderColor: "#0F172A",
                backgroundColor: "#f1f5f9",
              },
            }}
          >
            {isUploading ? (
              <CircularProgress size={24} sx={{ color: "#0F172A" }} />
            ) : (
              <>
                <AddIcon sx={{ fontSize: 28, color: "#64748b", mb: 0.5 }} />
                <Typography variant="caption" sx={{ color: "#475569", fontWeight: 600, fontSize: "0.75rem" }}>
                  Add More
                </Typography>
              </>
            )}
          </Box>
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteTargetIndex !== null}
        onClose={() => setDeleteTargetIndex(null)}
        PaperProps={{ sx: { borderRadius: "6px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#1e293b", fontSize: "1.1rem" }}>
          Delete Photo?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#64748b", fontSize: "0.9rem" }}>
            {deleteTargetIndex !== null && galleryItems[deleteTargetIndex]?.isLocal
              ? "Are you sure you want to remove this unsaved photo from your preview?"
              : "Are you sure you want to permanently delete this saved photo from your profile? This action cannot be undone."}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteTargetIndex(null)}
            sx={{ textTransform: "none", color: "#64748b", fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: "4px" }}
          >
            Delete Photo
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Photos;
