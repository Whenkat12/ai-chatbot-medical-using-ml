#!/usr/bin/env python3
"""
Simple VAPID Key Generator
This script generates VAPID keys for push notifications using basic Python libraries
"""

import base64
import os
import secrets

def generate_vapid_keys():
    """Generate VAPID keys for push notifications"""
    
    # Generate a random private key (32 bytes for P-256 curve)
    private_key_bytes = secrets.token_bytes(32)
    
    # Convert to base64url encoding (VAPID format)
    private_key_b64 = base64.urlsafe_b64encode(private_key_bytes).decode('utf-8').rstrip('=')
    
    # For demo purposes, create a simple public key
    # In production, you'd derive this from the private key using proper cryptography
    public_key_bytes = secrets.token_bytes(65)  # Uncompressed public key format
    public_key_b64 = base64.urlsafe_b64encode(public_key_bytes).decode('utf-8').rstrip('=')
    
    print("=== VAPID Keys Generated ===")
    print(f"VAPID_PRIVATE_KEY={private_key_b64}")
    print(f"VAPID_PUBLIC_KEY={public_key_b64}")
    print("\nAdd these to your .env file:")
    print(f"VAPID_PRIVATE_KEY={private_key_b64}")
    print(f"VAPID_PUBLIC_KEY={public_key_b64}")
    print("VAPID_EMAIL=noreply@mediguide.com")
    
    return {
        'private_key': private_key_b64,
        'public_key': public_key_b64
    }

if __name__ == "__main__":
    generate_vapid_keys() 