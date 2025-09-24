import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './StellarNexus.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import PostModal from '@/components/PostModal';
import { VideoPost } from '@/types/elearning';
import { stellarNexusService, StellarSubnode, StellarCore } from '@/services/stellarNexusService';
import { userXPService } from '@/services/userXPService';

// Core-specific colors with black-red-black center
const coreStyles = {
    Ignition: {
        coreColor: 0x000000,  // Black center
        surfaceColor: 0xFF0000,  // Red middle
        coronaColor: 0x000000   // Black outer
    },
    Insight: {
        coreColor: 0x000000,  // Black center
        surfaceColor: 0xFF0000,  // Red middle
        coronaColor: 0x000000   // Black outer
    },
    Transformation: {
        coreColor: 0x000000,  // Black center
        surfaceColor: 0xFF0000,  // Red middle
        coronaColor: 0x000000   // Black outer
    }
};

// Metatron's Cube vertices (centered at origin, unit size)
const metatronVertices = [
  // Center
  [0, 0, 0],
  // Cube corners
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  // Octahedron (midpoints of cube faces)
  [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]
];

// Placement constants

const CONSTELLATION_RADIUS = 2.5; // Increased for more spacing
const FAMILY_RADIUS = 4.5; // Increased for more spacing

// 1. Calculate constellation weights and sort
const getConstellationWeights = (core: keyof StellarCore, cores: StellarCore) => {
  const allSubnodes = cores[core];
  const constellationMap: Record<string, { subnodes: StellarSubnode[], minDifficulty: number, weight: number }> = {};
  
  // Group subnodes by constellation
  allSubnodes.forEach((s) => {
    if (!constellationMap[s.constellationAlias]) {
      constellationMap[s.constellationAlias] = { subnodes: [], minDifficulty: s.difficulty, weight: 0 };
    }
    constellationMap[s.constellationAlias].subnodes.push(s);
    if (s.difficulty < constellationMap[s.constellationAlias].minDifficulty) {
      constellationMap[s.constellationAlias].minDifficulty = s.difficulty;
    }
  });
  
  // Calculate weights based on difficulty (0=10, 1=9, 2=8, etc.)
  Object.keys(constellationMap).forEach((c) => {
    const group = constellationMap[c].subnodes;
    const totalWeight = group.reduce((sum, subnode) => {
      // Difficulty 0 = weight 10, difficulty 1 = weight 9, etc.
      const weight = 10 - subnode.difficulty;
      return sum + weight;
    }, 0);
    constellationMap[c].weight = totalWeight;
  });
  
  // Return sorted array of {name, weight, minDifficulty, subnodes}
  return Object.entries(constellationMap)
    .map(([name, v]) => ({ name, weight: v.weight, minDifficulty: v.minDifficulty, subnodes: v.subnodes }))
    .sort((a, b) => b.weight - a.weight);
};

// Helper to determine if a subnode should be shown based on userXP
function canShowSubnode(subnode: { difficulty: number }, userXP: number) {
  if (subnode.difficulty <= 5) return true; // Easy
  if (subnode.difficulty <= 7) return userXP >= 10000; // Medium
  return userXP >= 20000; // Hard
}

const StellarNexus: React.FC = () => {
  const navigate = useNavigate();
  const [activeCore, setActiveCore] = useState('Ignition');
  const [selectedConstellation, setSelectedConstellation] = useState('');
  const [selectedSubnode, setSelectedSubnode] = useState('');
  const [focusedConstellation, setFocusedConstellation] = useState('');
  const [focusedConstellationCenter, setFocusedConstellationCenter] = useState<[number, number, number] | null>(null);
  const [showLines, setShowLines] = useState(true);
  const [userXP, setUserXP] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [selectedFamily, setSelectedFamily] = useState('');
  const [selectedConstellationFilter, setSelectedConstellationFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Real posts will be loaded from the database
  const [stellarCores, setStellarCores] = useState<StellarCore>({
    Ignition: [],
    Insight: [],
    Transformation: []
  });

  // Load stellar cores data and user XP
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Load stellar cores
        const cores = await stellarNexusService.getStellarCores();
        setStellarCores(cores);
        console.log('✅ Loaded stellar cores:', cores);
        
        // Load user XP (using your user ID)
        const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
        const userXPValue = await userXPService.getUserXP(userId);
        setUserXP(userXPValue);
        console.log('✅ Loaded user XP:', userXPValue);
        
      } catch (error) {
        console.error('❌ Error loading data:', error);
        setError('Failed to load stellar nexus data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);


  
  // Post modal state
  const [selectedPost, setSelectedPost] = useState<VideoPost | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  
  // Text popup state
  const [textPopup, setTextPopup] = useState<{
    title: string;
    id: string;
    difficulty: number;
    xpReward: number;
    constellationAlias: string;
    familyAlias: string;
    position: { x: number; y: number };
  } | null>(null);

  // Add this line to define subnodesForFocused
  const subnodesForFocused = focusedConstellation
    ? stellarCores[activeCore as keyof StellarCore].filter(
        (s) => s.constellationAlias === focusedConstellation
      )
    : [];

  // Refs for Three.js
  const ignitionRef = useRef<HTMLDivElement>(null);
  const insightRef = useRef<HTMLDivElement>(null);
  const transformationRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<{ [key: string]: any }>({});
  const constellationCentersRef = useRef<{ [key: string]: [number, number, number] }>({});
  
  // Store references to lines and orbits for visibility toggling
  const linesAndOrbitsRef = useRef<{ [key: string]: THREE.Object3D[] }>({});
  
  // Function to toggle visibility of lines and orbits
  const toggleLinesAndOrbits = (visible: boolean) => {
    console.log("🎯 Toggling lines and orbits visibility to:", visible);
    Object.values(linesAndOrbitsRef.current).forEach(objects => {
      objects.forEach(obj => {
        obj.visible = visible;
      });
    });
  };

  // Post modal handlers
  const handleSubnodeClick = async (subnodeId: string) => {
    console.log('🔍 handleSubnodeClick called with:', subnodeId);
    setTextPopup(null); // Hide text popup
    try {
      const post = await stellarNexusService.getPostById(subnodeId);
      console.log('📺 Found post:', post);
      if (post) {
        // Convert post to VideoPost format
        const videoPost: VideoPost = {
          id: post.id,
          title: post.title,
          description: post.excerpt || '',
          content: post.content,
          youtubeUrl: post.video_url,
          youtubeId: post.youtube_id || '',
          thumbnail: post.image_url,
          difficulty: post.difficulty,
          constellationFamily: post.constellation_family,
          constellation: post.constellation,
          level: post.level,
          xpReward: post.xp_reward,
          tags: post.tags || [],
          isPublished: post.is_published,
          createdAt: post.created_at,
          updatedAt: post.updated_at,
          userId: post.user_id,
          isPublic: post.is_public,
          featured: post.featured,
          likesCount: post.likes_count || 0,
          commentsCount: post.comments_count || 0
        };
        setSelectedPost(videoPost);
        setIsPostModalOpen(true);
        console.log('✅ Post modal opened');
      } else {
        console.log(`❌ No post found for subnode: ${subnodeId}`);
      }
    } catch (error) {
      console.error('❌ Error fetching post:', error);
    }
  };

  const handlePostModalClose = () => {
    setIsPostModalOpen(false);
    setSelectedPost(null);
  };

  const handleVideoComplete = async (postId: string) => {
    try {
      console.log('Video completed for post:', postId);
      
      // Add XP to user
      const userId = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
      const xpToAdd = selectedPost?.xpReward || 0;
      
      if (xpToAdd > 0) {
        const success = await userXPService.addUserXP(userId, xpToAdd);
        if (success) {
          const newXP = userXP + xpToAdd;
          setUserXP(newXP);
          console.log(`✅ Added ${xpToAdd} XP to user. New total: ${newXP}`);
        } else {
          console.error('❌ Failed to add XP to user');
        }
      }
      
      // Update selected post
      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost({
          ...selectedPost,
          completedBy: [...(selectedPost.completedBy || []), userId]
        });
      }
      
    } catch (error) {
      console.error('Error marking video as completed:', error);
    }
  };

  // Create a beautiful Three.js scene with enhanced core design
  const createSimpleScene = (container: HTMLDivElement, coreName: string) => {
    console.log(`🎨 Creating beautiful scene for ${coreName}`);
    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1e);
    
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 8;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    
    const coreStyle = coreStyles[coreName as keyof typeof coreStyles];
    
    // 🌟 Create beautiful multi-layered core
    const coreGroup = new THREE.Group();
    
    // 1. Inner core (solid sphere) - RED
    const innerGeometry = new THREE.SphereGeometry(0.8, 64, 64);
    const innerMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xFF0000, // Pure red
      shininess: 100,
      emissive: 0xFF0000, // Red glow
      emissiveIntensity: 0.7
    });
    const innerCore = new THREE.Mesh(innerGeometry, innerMaterial);
    innerCore.castShadow = true;
    coreGroup.add(innerCore);

    // 1b. Add a semi-transparent red sphere for extra glow
    const glowGeometry = new THREE.SphereGeometry(0.5, 64, 64);
    const glowMaterial = new THREE.MeshPhongMaterial({
      color: 0xFF0000,
      transparent: true,
      opacity: 0.25,
      emissive: 0xFF0000,
      emissiveIntensity: 0.8,
      shininess: 10,
      depthWrite: false
    });
    const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
    coreGroup.add(glowSphere);
    
    // 2. Middle layer (pulsing ring) - RED
    const ringGeometry = new THREE.TorusGeometry(1.2, 0.15, 16, 100);
    const ringMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xFF0000, // Pure red
      transparent: true,
      opacity: 1.0,
      emissive: 0xFF0000,
      emissiveIntensity: 0.5
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    coreGroup.add(ring);
    
    // Add a second red ring for more prominence
    const ring2Geometry = new THREE.TorusGeometry(1.0, 0.08, 16, 100);
    const ring2Material = new THREE.MeshPhongMaterial({ 
      color: 0xFF4444, // Lighter red
      transparent: true,
      opacity: 0.9,
      emissive: 0xFF4444,
      emissiveIntensity: 0.4
    });
    const ring2 = new THREE.Mesh(ring2Geometry, ring2Material);
    ring2.rotation.x = Math.PI / 2;
    ring2.rotation.z = Math.PI / 4;
    coreGroup.add(ring2);
    
    // 3. Outer corona (multiple layers) - BLACK
    for (let i = 0; i < 3; i++) {
      const coronaGeometry = new THREE.SphereGeometry(0.7 + i * 0.1, 32, 32);
      const coronaMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x000000, // Pure black
        transparent: true,
        opacity: 0.1 - i * 0.02,
        side: THREE.BackSide
      });
      const corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
      coreGroup.add(corona);
    }
    
    // 4. Energy field particles
    const particleCount = 200;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      const radius = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
      
      particleSizes[i] = Math.random() * 0.1 + 0.02;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
    
    const particleMaterial = new THREE.PointsMaterial({ 
      color: coreStyle.surfaceColor,
      size: 0.05,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    coreGroup.add(particles);
    
    // 5. Orbital rings
    for (let i = 0; i < 2; i++) {
      const orbitalGeometry = new THREE.TorusGeometry(2.5 + i * 0.5, 0.02, 8, 100);
      const orbitalMaterial = new THREE.MeshBasicMaterial({ 
        color: coreStyle.surfaceColor,
        transparent: true,
        opacity: 0.4
      });
      const orbital = new THREE.Mesh(orbitalGeometry, orbitalMaterial);
      orbital.rotation.x = Math.PI / 2;
      orbital.rotation.z = Math.PI / 4 * i;
      coreGroup.add(orbital);
    }
    
    scene.add(coreGroup);
    
    // 🌟 Add subnodes with proper depth and grouping
    const subnodes = stellarCores[coreName as keyof StellarCore] || [];
    console.log(`📊 Total subnodes for ${coreName}:`, subnodes.length);
    console.log(`👤 User XP:`, userXP);
    
    // Apply filters
    let filteredSubnodes = subnodes.filter(s => canShowSubnode(s, userXP));
    
    // Apply family filter
    if (selectedFamily) {
      filteredSubnodes = filteredSubnodes.filter(s => s.familyAlias === selectedFamily);
    }
    
    // Apply constellation filter
    if (selectedConstellationFilter) {
      filteredSubnodes = filteredSubnodes.filter(s => s.constellationAlias === selectedConstellationFilter);
    }
    
    console.log(`🎯 Rendering ${filteredSubnodes.length} subnodes for ${coreName} (after filtering)`);
    
    // Debug: Show difficulty distribution
    const difficultyCounts = filteredSubnodes.reduce((acc, s) => {
      acc[s.difficulty] = (acc[s.difficulty] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    console.log(`📈 Difficulty distribution:`, difficultyCounts);
    
    const subnodeGroup = new THREE.Group();
    
    // Group subnodes by family and constellation
    const familyGroups: { [family: string]: { [constellation: string]: typeof subnodes } } = {};
    
    filteredSubnodes.forEach(subnode => {
      // Use "Default Family" and "Default Constellation" for unknown values
      const familyAlias = subnode.familyAlias === 'Unknown' ? 'Default Family' : subnode.familyAlias;
      const constellationAlias = subnode.constellationAlias === 'Unknown' ? 'Default Constellation' : subnode.constellationAlias;
      
      if (!familyGroups[familyAlias]) {
        familyGroups[familyAlias] = {};
      }
      if (!familyGroups[familyAlias][constellationAlias]) {
        familyGroups[familyAlias][constellationAlias] = [];
      }
      familyGroups[familyAlias][constellationAlias].push(subnode);
    });
    
    console.log('🏗️ Family groups:', familyGroups);
    
    // Position families in different quadrants
    const families = Object.keys(familyGroups);
    console.log(`🏗️ Rendering ${families.length} families:`, families);
    
    // 1. Get constellation weights for positioning
    const constellationWeights = getConstellationWeights(coreName as keyof StellarCore, stellarCores);
    console.log(`⚖️ Constellation weights for ${coreName}:`, constellationWeights);
    
    // 2. Create cores and threading system
    const constellationPositions: { [key: string]: [number, number, number] } = {};
    const familyPositions: { [key: string]: [number, number, number] } = {};
    
    // Create family cores and position them in 3D 360° around school core
    families.forEach((familyName, familyIndex) => {
      const familyCount = families.length;
      
      // Use golden ratio for better 3D distribution
      const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 degrees
      const phi = Math.acos(1 - 2 * (familyIndex + 0.5) / familyCount); // [0, pi]
      const theta = familyIndex * goldenAngle; // [0, 2pi]
      
      // Calculate family weight (sum of all constellation weights in this family)
      const familyConstellations = Object.keys(familyGroups[familyName]);
      const familyWeight = familyConstellations.reduce((total, constellationName) => {
        const constellationWeight = constellationWeights.find(c => c.name === constellationName)?.weight || 1;
        return total + constellationWeight;
      }, 0);
      
      // Distance from school core based on family weight (higher weight = closer)
      const maxFamilyWeight = Math.max(...families.map(f => {
        const fConstellations = Object.keys(familyGroups[f]);
        return fConstellations.reduce((total, c) => {
          const cWeight = constellationWeights.find(cw => cw.name === c)?.weight || 1;
          return total + cWeight;
        }, 0);
      }));
      const minFamilyWeight = Math.min(...families.map(f => {
        const fConstellations = Object.keys(familyGroups[f]);
        return fConstellations.reduce((total, c) => {
          const cWeight = constellationWeights.find(cw => cw.name === c)?.weight || 1;
          return total + cWeight;
        }, 0);
      }));
      const familyWeightRange = maxFamilyWeight - minFamilyWeight || 1;
      const normalizedFamilyWeight = (familyWeight - minFamilyWeight) / familyWeightRange;
      
      // Distance from core: higher weight = closer (inverse relationship)
      const familyRadius = 4 + (1 - normalizedFamilyWeight) * 3; // 1-4 units from school core
      
      const familyCenter: [number, number, number] = [
        familyRadius * Math.sin(phi) * Math.cos(theta),
        familyRadius * Math.sin(phi) * Math.sin(theta),
        familyRadius * Math.cos(phi)
      ];
      familyPositions[familyName] = familyCenter;
      
      // Create family core (different shade from school core) - much smaller size
      const familyCoreGeometry = new THREE.SphereGeometry(0.3, 16, 16);
      const familyCoreMaterial = new THREE.MeshPhongMaterial({ 
        color: 0xffb347, // Light orange
        shininess: 100,
        emissive: 0xffb347, // Light orange
        emissiveIntensity: 0.3
      });
      const familyCoreMesh = new THREE.Mesh(familyCoreGeometry, familyCoreMaterial);
      familyCoreMesh.position.set(familyCenter[0], familyCenter[1], familyCenter[2]);
      
      // Add glow effect to family core
      const familyGlowGeometry = new THREE.SphereGeometry(0.45, 16, 16);
      const familyGlowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffb347, // Light orange
        transparent: true,
        opacity: 0.4,
        side: THREE.BackSide
      });
      const familyGlow = new THREE.Mesh(familyGlowGeometry, familyGlowMaterial);
      familyCoreMesh.add(familyGlow);
      
      subnodeGroup.add(familyCoreMesh);
      
      // Connect family core to main core
      const familyToCoreLine = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(familyCenter[0], familyCenter[1], familyCenter[2])
      ]);
      const familyToCoreMaterial = new THREE.LineBasicMaterial({ 
        color: 0xffb347, // Light orange to match family core
        transparent: true, 
        opacity: 0.5 
      });
      const familyToCoreLineMesh = new THREE.Line(familyToCoreLine, familyToCoreMaterial);
      subnodeGroup.add(familyToCoreLineMesh);
      
      // Position constellations within this family
      const constellations = Object.keys(familyGroups[familyName]);
      const constellationCount = constellations.length;
      
      constellations.forEach((constellationName, constellationIndex) => {
        // Find constellation weight
        const constellationWeight = constellationWeights.find(c => c.name === constellationName)?.weight || 1;
        
        // Calculate distance from family core based on constellation weight (higher weight = closer)
        const maxWeight = Math.max(...constellationWeights.map(c => c.weight));
        const minWeight = Math.min(...constellationWeights.map(c => c.weight));
        const weightRange = maxWeight - minWeight || 1;
        const normalizedWeight = (constellationWeight - minWeight) / weightRange;
        
        // Distance from family core: higher weight = closer (inverse relationship)
        const constellationRadius = 2.0 + (1 - normalizedWeight) * 2.0; // 1.0-3.0 units from family core
        
        // Position constellation in 3D 360° around family center
        const constellationAngle = (constellationIndex / constellationCount) * 2 * Math.PI;
        
        // Add some vertical variation for 3D distribution
        const verticalOffset = Math.sin(constellationIndex * 1.5) * 1;
        
        const constellationCenter: [number, number, number] = [
          familyCenter[0] + constellationRadius * Math.cos(constellationAngle),
          familyCenter[1] + constellationRadius * Math.sin(constellationAngle),
          familyCenter[2] + verticalOffset
        ];
        
        constellationPositions[constellationName] = constellationCenter;
        constellationCentersRef.current[`${coreName}:${constellationName}`] = constellationCenter;
        
        // Create constellation core (blue, bigger than subnodes, smaller than family) - smaller size
        const constellationCoreGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const constellationCoreMaterial = new THREE.MeshPhongMaterial({ 
          color: 0x87ceeb, // Light blue
          shininess: 100,
          emissive: 0x87ceeb, // Light blue
          emissiveIntensity: 0.3
        });
        const constellationCoreMesh = new THREE.Mesh(constellationCoreGeometry, constellationCoreMaterial);
        constellationCoreMesh.position.set(constellationCenter[0], constellationCenter[1], constellationCenter[2]);
        
        // Add glow effect to constellation core
        const constellationGlowGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const constellationGlowMaterial = new THREE.MeshBasicMaterial({ 
          color: 0x87ceeb, // Light blue
          transparent: true,
          opacity: 0.4,
          side: THREE.BackSide
        });
        const constellationGlow = new THREE.Mesh(constellationGlowGeometry, constellationGlowMaterial);
        constellationCoreMesh.add(constellationGlow);
        
        subnodeGroup.add(constellationCoreMesh);
        
        // Connect constellation core to family core
        const constellationToFamilyLine = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(familyCenter[0], familyCenter[1], familyCenter[2]),
          new THREE.Vector3(constellationCenter[0], constellationCenter[1], constellationCenter[2])
        ]);
        const constellationToFamilyMaterial = new THREE.LineBasicMaterial({ 
          color: 0x87ceeb, // Light blue to match constellation core
          transparent: true, 
          opacity: 0.5 
        });
        const constellationToFamilyLineMesh = new THREE.Line(constellationToFamilyLine, constellationToFamilyMaterial);
        subnodeGroup.add(constellationToFamilyLineMesh);

        // Create subnodes for this constellation using simple circular positioning
        const constellationSubnodes = familyGroups[familyName][constellationName];
        
        // Sort subnodes by difficulty (easy first, hard last)
        const sortedSubnodes = [...constellationSubnodes].sort((a, b) => a.difficulty - b.difficulty);
        
        // Create 10 spherical shells around constellation center (more spaced out)
        const orbitCount = 10;
        const orbitRadiuses = Array.from({ length: orbitCount }, (_, i) => 1.0 + i * 0.2); // 0.8, 1.3, 1.8, 2.3, 2.8, 3.3, 3.8, 4.3, 4.8, 5.3
        
        // Create spherical shell visual guides (non-interactive) - always create but control visibility
        console.log("🎯 Creating orbits...");
        const orbitShells: THREE.Object3D[] = [];
        orbitRadiuses.forEach((radius, orbitIndex) => {
          const shellGeometry = new THREE.SphereGeometry(radius, 16, 16);
          const shellMaterial = new THREE.MeshBasicMaterial({
            color: 0x444444,
            transparent: true,
            opacity: 0.05, // Much more transparent
            wireframe: true,
            side: THREE.DoubleSide
          });
          const shellMesh = new THREE.Mesh(shellGeometry, shellMaterial);
          shellMesh.position.set(constellationCenter[0], constellationCenter[1], constellationCenter[2]);
          shellMesh.userData = { isShell: true }; // Mark as non-interactive shell
          shellMesh.visible = showLines; // Set initial visibility
          subnodeGroup.add(shellMesh);
          orbitShells.push(shellMesh);
        });
        
        // Unified Metatron positioning for ALL subnodes in the constellation
        sortedSubnodes.forEach((subnode, globalSubnodeIndex) => {
          // Get Metatron vertex for this subnode (unified across all difficulties)
          const metatronIndex = globalSubnodeIndex % metatronVertices.length;
          const v = metatronVertices[metatronIndex];
          const norm = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]) || 1;
          const dir = [v[0]/norm, v[1]/norm, v[2]/norm];
          
          // Get orbit radius based on difficulty
          const orbitIndex = Math.min(subnode.difficulty, orbitCount - 1);
          const orbitRadius = orbitRadiuses[orbitIndex];
          
          // Position on spherical shell using Metatron direction
          const pos = [
            constellationCenter[0] + orbitRadius * dir[0],
            constellationCenter[1] + orbitRadius * dir[1],
            constellationCenter[2] + orbitRadius * dir[2]
          ];
          
          // Create subnode with consistent size (all same size) - smaller size
          const subnodeSize = 0.1; // Fixed size for all subnodes
          const subnodeGeometry = new THREE.SphereGeometry(subnodeSize, 16, 16);
          
          // Light grey color for all subnodes
          const subnodeColor = 0xcccccc; // Light grey
          
          const subnodeMaterial = new THREE.MeshPhongMaterial({ 
            color: subnodeColor,
            shininess: 50,
            emissive: subnodeColor,
            emissiveIntensity: 0.3
          });
          const subnodeMesh = new THREE.Mesh(subnodeGeometry, subnodeMaterial);
          subnodeMesh.position.set(pos[0], pos[1], pos[2]);
          // Add glow effect
          const glowGeometry = new THREE.SphereGeometry(subnodeSize * 1.5, 16, 16);
          const glowMaterial = new THREE.MeshBasicMaterial({ 
            color: subnodeMaterial.color,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
          });
          const glow = new THREE.Mesh(glowGeometry, glowMaterial);
          subnodeMesh.add(glow);
          
          // Add subtle white glow
          const whiteGlowGeometry = new THREE.SphereGeometry(subnodeSize * 1.8, 16, 16);
          const whiteGlowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide
          });
          const whiteGlow = new THREE.Mesh(whiteGlowGeometry, whiteGlowMaterial);
          subnodeMesh.add(whiteGlow);
          // Add connection line to constellation center
          const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(constellationCenter[0], constellationCenter[1], constellationCenter[2]),
            new THREE.Vector3(pos[0], pos[1], pos[2])
          ]);
          const lineMaterial = new THREE.LineBasicMaterial({ 
            color: 0xcccccc, // Light grey to match subnodes
            transparent: true,
            opacity: 0.7
          });
          const line = new THREE.Line(lineGeometry, lineMaterial);
          subnodeGroup.add(line);
          // Add click handler
          subnodeMesh.userData = { 
            title: subnode.title,
            id: subnode.id,
            constellationAlias: subnode.constellationAlias,
            familyAlias: subnode.familyAlias,
            difficulty: subnode.difficulty,
            xpReward: subnode.xpReward
          };
          subnodeGroup.add(subnodeMesh);
        });
        
        // Add connection lines between all subnodes in the constellation - always create but control visibility
        console.log("🎯 Creating connection lines...");
        const connectionLines: THREE.Object3D[] = [];
        if (sortedSubnodes.length > 1) {
          console.log("✅ Creating connection lines...");
          const points = sortedSubnodes.map((subnode, globalSubnodeIndex) => {
            // Get Metatron vertex for this subnode (unified across all difficulties)
            const metatronIndex = globalSubnodeIndex % metatronVertices.length;
            const v = metatronVertices[metatronIndex];
            const norm = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]) || 1;
            const dir = [v[0]/norm, v[1]/norm, v[2]/norm];
            
            // Get orbit radius based on difficulty
            const orbitIndex = Math.min(subnode.difficulty, orbitCount - 1);
            const orbitRadius = orbitRadiuses[orbitIndex];
            
            // Position on spherical shell using Metatron direction
            return new THREE.Vector3(
              constellationCenter[0] + orbitRadius * dir[0],
              constellationCenter[1] + orbitRadius * dir[1],
              constellationCenter[2] + orbitRadius * dir[2]
            );
          });
          
          // Close the constellation by connecting last to first
          points.push(points[0]);
          
          const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
          const lineMaterial = new THREE.LineBasicMaterial({ 
            color: 0x87ceeb, // Light blue to match constellation core
            transparent: true, 
            opacity: 0.7 
          });
          const threadLine = new THREE.Line(lineGeometry, lineMaterial);
          threadLine.visible = showLines; // Set initial visibility
          subnodeGroup.add(threadLine);
          connectionLines.push(threadLine);
        }
        
        // Store references to all lines and orbits for this constellation
        const constellationKey = `${coreName}:${constellationName}`;
        if (!linesAndOrbitsRef.current[constellationKey]) {
          linesAndOrbitsRef.current[constellationKey] = [];
        }
        linesAndOrbitsRef.current[constellationKey].push(...orbitShells, ...connectionLines);
      });
    });
    
    scene.add(subnodeGroup);
    
    console.log(`🎨 Added subnode group to scene with ${subnodeGroup.children.length} children`);
    
    // 💡 Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(coreStyle.surfaceColor, 1, 10);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    // Add controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 15;
    
    // Animation loop with enhanced effects
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      
      const time = clock.getElapsedTime();
      
      // Rotate core group
      coreGroup.rotation.y += 0.005;
      coreGroup.rotation.x = Math.sin(time * 0.5) * 0.1;
      
      // Pulse the ring
      ring.scale.setScalar(1 + Math.sin(time * 3) * 0.1);
      
      // Rotate orbital rings
      coreGroup.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh && child.geometry instanceof THREE.TorusGeometry) {
          child.rotation.y += 0.002 * (index + 1);
        }
      });
      
      // Animate particles
      particles.rotation.y += 0.001;
      particles.rotation.x += 0.0005;
      
      // Animate subnodes
      subnodeGroup.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry) {
          child.rotation.y += 0.01;
          child.position.y += Math.sin(time * 2 + index) * 0.001;
        }
      });
      
      // Pulse point light
      pointLight.intensity = 1 + Math.sin(time * 2) * 0.3;
      
      controls.update();
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Store scene reference
    sceneRefs.current[coreName] = { scene, camera, renderer, controls };
    
    // Add click handler
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    const handleClick = (event: MouseEvent) => {
      console.log('🖱️ Click detected at:', event.clientX, event.clientY);
      
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      console.log('🎯 Mouse coordinates:', mouse.x, mouse.y);
      
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(subnodeGroup.children, true).filter(intersect => {
        // Filter out shell objects (non-interactive)
        return !intersect.object.userData.isShell;
      });
      
      console.log('🎯 Intersects found:', intersects.length);
      console.log('🎯 Subnode group children:', subnodeGroup.children.length);
      
      if (intersects.length > 0) {
        const clickedObject = intersects[0].object;
        console.log('🎯 Clicked object:', clickedObject);
        console.log('🎯 User data:', clickedObject.userData);
        
        if (clickedObject.userData && clickedObject.userData.title) {
          console.log('🖱️ Clicked subnode:', clickedObject.userData.title);
          console.log('📊 Difficulty:', clickedObject.userData.difficulty);
          console.log('⭐ XP Reward:', clickedObject.userData.xpReward);
          
          // Show text popup with actual subnode data
          setTextPopup({
            title: clickedObject.userData.title,
            id: clickedObject.userData.id,
            difficulty: clickedObject.userData.difficulty,
            xpReward: clickedObject.userData.xpReward,
            constellationAlias: clickedObject.userData.constellationAlias,
            familyAlias: clickedObject.userData.familyAlias,
            position: { x: event.clientX, y: event.clientY }
          });
          
          console.log('📱 Text popup set for:', clickedObject.userData.title);
          
          // Auto-hide popup after 3 seconds
          setTimeout(() => {
            setTextPopup(null);
            console.log('⏰ Text popup auto-hidden');
          }, 3000);
        } else {
          console.log('❌ Clicked object has no userData or title');
        }
      } else {
        console.log('❌ No intersects found');
      }
    };
    
    renderer.domElement.addEventListener('click', handleClick);
    
    // Also add click handler to container for testing
    container.addEventListener('click', (event) => {
      console.log('📦 Container click detected at:', event.clientX, event.clientY);
    });
    
    console.log(`✅ Beautiful scene created for ${coreName} with ${subnodes.length} subnodes`);
  };

  // Initialize scenes
  useEffect(() => {
    console.log("🚀 Starting Stellar Nexus initialization...");
    
    try {
      if (typeof THREE === 'undefined') {
        throw new Error('Three.js is not available');
      }
      
      console.log("✅ Three.js is available");
      setIsLoading(false);
    } catch (err) {
      console.error("❌ Error initializing:", err);
      setError(`Failed to initialize: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setIsLoading(false);
    }
  }, []);

  // Create scenes when containers are ready and data is loaded
  useEffect(() => {
    if (!isLoading && !error && Object.values(stellarCores).some(cores => cores.length > 0)) {
      console.log("🎨 Creating Three.js scenes with loaded data...");
      
      const createScenes = () => {
        console.log("🔍 Checking containers...");
        console.log("Ignition ref:", ignitionRef.current);
        console.log("Insight ref:", insightRef.current);
        console.log("Transformation ref:", transformationRef.current);
        
        // Clean up existing scenes first (but preserve the scene structure)
        Object.values(sceneRefs.current).forEach((sceneRef: any) => {
          if (sceneRef.renderer) {
            sceneRef.renderer.dispose();
          }
        });
        sceneRefs.current = {};
        
        if (ignitionRef.current) {
          console.log("✅ Creating Ignition scene");
          createSimpleScene(ignitionRef.current, 'Ignition');
        } else {
          console.log("❌ Ignition container not ready");
        }
        
        if (insightRef.current) {
          console.log("✅ Creating Insight scene");
          createSimpleScene(insightRef.current, 'Insight');
        } else {
          console.log("❌ Insight container not ready");
        }
        
        if (transformationRef.current) {
          console.log("✅ Creating Transformation scene");
          createSimpleScene(transformationRef.current, 'Transformation');
        } else {
          console.log("❌ Transformation container not ready");
        }
      };
      
      // Try immediately
      createScenes();
      
      // If not ready, try again after a short delay
      if (!ignitionRef.current || !insightRef.current || !transformationRef.current) {
        console.log("⏳ Some containers not ready, retrying in 100ms...");
        setTimeout(createScenes, 100);
      }
    }
  }, [isLoading, error, stellarCores]); // Removed showLines dependency since we now toggle visibility

  // Set initial visibility of lines and orbits when scenes are created
  useEffect(() => {
    if (!isLoading && Object.keys(linesAndOrbitsRef.current).length > 0) {
      console.log("🎯 Setting initial visibility to:", showLines);
      toggleLinesAndOrbits(showLines);
    }
  }, [isLoading, showLines]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(sceneRefs.current).forEach((sceneRef: any) => {
        if (sceneRef.renderer) {
          sceneRef.renderer.dispose();
        }
      });
    };
  }, []);

  // Hamburger menu toggle functionality
  useEffect(() => {
    const panel = document.getElementById('core-selector-panel');
    const burger = document.getElementById('hburger');

    if (!panel || !burger) return;

    // 1 — start hidden
    panel.classList.add('is-closed');

    // 2 — toggle on click
    const handleBurgerClick = () => {
      panel.classList.toggle('is-closed');
      burger.classList.toggle('open');
    };

    burger.addEventListener('click', handleBurgerClick);

    // 3 — optional: click outside closes drawer
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (!panel.contains(target) && !burger.contains(target)) {
        panel.classList.add('is-closed');
        burger.classList.remove('open');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    // Cleanup event listeners
    return () => {
      burger.removeEventListener('click', handleBurgerClick);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  // Close text popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element;
      // Don't close if clicking on the popup itself or on Three.js canvas
      if (target.closest('[data-popup="true"]') || target.closest('canvas')) {
        return;
      }
      if (textPopup) {
        setTextPopup(null);
      }
    };

    if (textPopup) {
      // Add a small delay to prevent immediate closure
      const timeoutId = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('click', handleClickOutside);
      };
    }
  }, [textPopup]);

  // Show core function
  const showCore = (coreName: string) => {
    console.log(`Switching to core: ${coreName}`);
    setActiveCore(coreName);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div 
        id="roadmap-canva3D"
        style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div style={{ textAlign: 'center', color: 'white', zIndex: 1000 }}>
          <div style={{ fontSize: '24px', marginBottom: '20px' }}>🌌</div>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>Initializing Stellar Nexus...</div>
          <div style={{ fontSize: '14px', opacity: 0.7 }}>Loading 3D visualization</div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div 
        id="roadmap-canva3D"
        style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div style={{ textAlign: 'center', color: 'white', zIndex: 1000, maxWidth: '500px', padding: '20px' }}>
          <div style={{ fontSize: '24px', marginBottom: '20px' }}>⚠️</div>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>Stellar Nexus Error</div>
          <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '20px' }}>{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            style={{ 
              background: 'rgba(255, 255, 255, 0.1)', 
              border: '1px solid rgba(255, 255, 255, 0.3)', 
              color: 'white', 
              padding: '10px 20px', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  const uniqueConstellations = Array.from(new Set(stellarCores[activeCore as keyof StellarCore].map(s => s.constellationAlias)));

  return (
    <div 
      id="roadmap-canva3D"
      style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}
    >
      {/* canvas layers */}
      <div 
        ref={ignitionRef}
        id="core-ignition3D" 
        className="core-canvas" 
        style={{ display: activeCore === 'Ignition' ? 'block' : 'none' }}
      ></div>
      <div 
        ref={insightRef}
        id="core-insight3D" 
        className="core-canvas" 
        style={{ display: activeCore === 'Insight' ? 'block' : 'none' }}
      ></div>
      <div 
        ref={transformationRef}
        id="core-transformation3D" 
        className="core-canvas" 
        style={{ display: activeCore === 'Transformation' ? 'block' : 'none' }}
      ></div>

      {/* sliding control panel */}
      <div id="core-selector-panel">
        <button onClick={() => showCore('Ignition')}>Ignition</button>
        <button onClick={() => showCore('Insight')}>Insight</button>
        <button onClick={() => showCore('Transformation')}>Transformation</button>

        {/* Family Filter */}
        <label htmlFor="familypicker">Family:</label>
        <select 
          id="familypicker" 
          className="pretty-select"
          value={selectedFamily}
          onChange={(e) => setSelectedFamily(e.target.value)}
        >
          <option value="">– All Families –</option>
          {Array.from(new Set(stellarCores[activeCore as keyof StellarCore].map(s => s.familyAlias))).map((family, index) => (
            <option key={index} value={family}>
              {family}
            </option>
          ))}
        </select>

        {/* Constellation Filter */}
        <label htmlFor="constellationfilter">Constellation:</label>
        <select 
          id="constellationfilter" 
          className="pretty-select"
          value={selectedConstellationFilter}
          onChange={(e) => setSelectedConstellationFilter(e.target.value)}
        >
          <option value="">– All Constellations –</option>
          {Array.from(new Set(stellarCores[activeCore as keyof StellarCore].map(s => s.constellationAlias))).map((constellation, index) => (
            <option key={index} value={constellation}>
              {constellation}
            </option>
          ))}
        </select>

        <label htmlFor="constellationpicker">Focus:</label>
        <select 
          id="constellationpicker" 
          className="pretty-select"
          value={focusedConstellation}
          onChange={(e) => {
            setFocusedConstellation(e.target.value);
            // Move camera/orbit controls to this constellation center
            const center = constellationCentersRef.current[`${activeCore}:${e.target.value}`];
            if (center && sceneRefs.current[activeCore]?.controls) {
              sceneRefs.current[activeCore].controls.target.set(center[0], center[1], center[2]);
              sceneRefs.current[activeCore].controls.update();
            }
          }}
        >
          <option value="">– Select constellation –</option>
          {uniqueConstellations.map((constellation, index) => (
            <option key={index} value={constellation}>
              {constellation}
            </option>
          ))}
        </select>

                  <button id="toggleLinesBtn" onClick={() => {
            console.log("🔘 Button clicked! Current showLines:", showLines);
            const newShowLines = !showLines;
            setShowLines(newShowLines);
            console.log("🔘 Setting showLines to:", newShowLines);
            toggleLinesAndOrbits(newShowLines);
          }}>
            {showLines ? 'Hide' : 'Show'} orbits & links
          </button>

        <select 
          id="subnodepicker" 
          className="pretty-select"
          value={selectedSubnode}
          onChange={(e) => setSelectedSubnode(e.target.value)}
        >
          <option value="">– Select sub-node –</option>
          {subnodesForFocused.map((subnode, index) => (
            <option key={index} value={subnode.title}>
              {subnode.title} (⭐{subnode.xpReward})
            </option>
          ))}
        </select>
      </div>

      {/* hamburger lives LAST so it's drawn on top */}
      <button id="hburger" title="Menu" aria-label="toggle menu">☰</button>
      <div id="subnode-info-box"></div>

      {/* Text Popup */}
      {textPopup && (
        <div 
          data-popup="true"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            left: textPopup.position.x + 10,
            top: textPopup.position.y - 10,
            background: 'rgba(0, 0, 0, 0.95)',
            border: '2px solid #ff0000',
            borderRadius: '8px',
            padding: '15px',
            color: 'white',
            fontSize: '14px',
            zIndex: 2000,
            maxWidth: '300px',
            boxShadow: '0 4px 20px rgba(255, 0, 0, 0.3)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#ff0000' }}>
            {textPopup.title}
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#ffd93d' }}>Difficulty:</span> {textPopup.difficulty}/9
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#6bcf7f' }}>XP Reward:</span> ⭐{textPopup.xpReward}
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#44BBA4' }}>Constellation:</span> {textPopup.constellationAlias}
          </div>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ color: '#E7BB41' }}>Family:</span> {textPopup.familyAlias}
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setTextPopup(null);
              console.log("🎬 Watch Video clicked for ID:", textPopup.id);
              // Navigate to the post page
              navigate(`/posts/${textPopup.id}`);
            }}
            style={{
              background: 'linear-gradient(45deg, #ff0000, #ff4444)',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 'bold',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(255, 0, 0, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
                          📄 View Post
          </button>
        </div>
      )}



              {/* Post Modal - Removed since we're navigating to post page instead */}
    </div>
  );
};

export default StellarNexus; 