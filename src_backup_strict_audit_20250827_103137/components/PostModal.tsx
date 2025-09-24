import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { VideoPost } from '@/types/elearning';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useToast } from '@/hooks/use-toast';
import { 
  Play, 
  Clock, 
  Star, 
  Tag, 
  X, 
  CheckCircle, 
  Zap,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

interface PostModalProps {
  post: VideoPost | null;
  isOpen: boolean;
  onClose: () => void;
  onVideoComplete?: (postId: string) => void;
}

const PostModal: React.FC<PostModalProps> = ({ 
  post, 
  isOpen, 
  onClose, 
  onVideoComplete 
}) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Navigate to single post page when modal opens
  useEffect(() => {
    if (isOpen && post) {
      navigate(`/video-post/${post.id}`);
      onClose(); // Close the modal since we're navigating away
    }
  }, [isOpen, post, navigate, onClose]);

  // This component now just handles navigation
  return null;
};

export default PostModal; 